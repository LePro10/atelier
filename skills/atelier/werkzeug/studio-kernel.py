# Übersetzt einmalig alle Metal-Kernel (node studio.mjs vorbereiten) und merkt sich, dass die GPU bereit ist.
from studio import *
from studio import _gpu_zeichen, _render
neu(320, 200); p = flasche(6, 3.4, 8); nahtlos("#d8b9a0", p); licht_farbset(p); kamera(p)
bpy.context.scene.cycles.samples = 4; bpy.context.scene.cycles.time_limit = 0; _, t = _render()
open(_gpu_zeichen(), "w").write(f"{t:.1f}"); sag(f"GPU bereit, erster Lauf {t:.0f} s")
