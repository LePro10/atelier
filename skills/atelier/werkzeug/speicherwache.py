# Hält Blender unter der Speichergrenze: python3 -I speicherwache.py <pid> <grenze GB> <pid des Aufrufers>
# Eigener Prozess, der schon läuft, bevor es eng wird. Er startet nichts, liest nur Zähler; «top» lief bei überlastetem Mac in die Zeitgrenze und die Grenze griff nicht.
import ctypes, os, shutil, signal, struct, sys, time
PID, GRENZE, CHEF = int(sys.argv[1]), float(sys.argv[2]), int(sys.argv[3])
MAC = sys.platform == 'darwin'
LIB = ctypes.CDLL('/usr/lib/libproc.dylib') if MAC else None
PLATTE = '/System/Volumes/Data' if os.path.isdir('/System/Volumes/Data') else '/'


def belegt(pid):
    """Arbeitsspeicher samt Grafik und Auslagerung in GB, None wenn der Prozess weg ist."""
    if MAC:
        b = ctypes.create_string_buffer(512)
        return struct.unpack_from('Q', b, 72)[0] / 1e9 if LIB.proc_pid_rusage(pid, 0, b) == 0 else None
    try:
        with open(f'/proc/{pid}/status') as f:
            return sum(int(z.split()[1]) for z in f if z.startswith(('VmRSS', 'VmSwap'))) / 1e6
    except OSError:
        return None


def lebt(pid):
    try: os.kill(pid, 0); return True
    except OSError: return False


def schluss(grund):
    try: os.kill(PID, signal.SIGKILL)
    except OSError: pass
    print(grund, flush=True); sys.exit(0)


spitze = gemeldet = 0
while True:
    gb = belegt(PID)
    if gb is None: break
    if gb > spitze: spitze = gb
    if spitze > gemeldet + .1: gemeldet = spitze; print(f'SPITZE {spitze:.1f}', flush=True)
    if gb > GRENZE: schluss('ZUVIEL')
    if shutil.disk_usage(PLATTE).free < 2e9: schluss('PLATTE')
    if not lebt(CHEF): schluss('VERWAIST')
    time.sleep(.2)
