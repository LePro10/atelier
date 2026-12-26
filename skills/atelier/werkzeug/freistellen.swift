// Maske des Vordergrundmotivs mit macOS Vision. Aufruf: freistellen <bild> <maske.png>  (schreibt Graustufen in Bildgrösse)
import Foundation
import Vision
import CoreImage
let a = CommandLine.arguments
guard a.count == 3, let bild = CIImage(contentsOf: URL(fileURLWithPath: a[1]), options: [.applyOrientationProperty: true]) else { FileHandle.standardError.write("Bild nicht lesbar\n".data(using: .utf8)!); exit(2) }
let anfrage = VNGenerateForegroundInstanceMaskRequest(), h = VNImageRequestHandler(ciImage: bild)
do {
  try h.perform([anfrage])
  guard let r = anfrage.results?.first, !r.allInstances.isEmpty else { FileHandle.standardError.write("Kein klares Motiv gefunden\n".data(using: .utf8)!); exit(3) }
  let maske = CIImage(cvPixelBuffer: try r.generateScaledMaskForImage(forInstances: r.allInstances, from: h))
  let k = CIContext(options: [.workingColorSpace: NSNull(), .outputColorSpace: NSNull()])
  try k.writePNGRepresentation(of: maske, to: URL(fileURLWithPath: a[2]), format: .L8, colorSpace: CGColorSpace(name: CGColorSpace.linearGray)!)
  print(r.allInstances.count)
} catch { FileHandle.standardError.write("Vision: \(error.localizedDescription)\n".data(using: .utf8)!); exit(4) }
