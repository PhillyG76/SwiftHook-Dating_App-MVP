import SwiftUI
import AVFoundation

struct VideoRecorderView: UIViewControllerRepresentable {
    let onComplete: (URL?) -> Void
    
    func makeUIViewController(context: Context) -> UIImagePickerController {
        let picker = UIImagePickerController()
        picker.delegate = context.coordinator
        picker.sourceType = .camera
        picker.mediaTypes = ["public.movie"]
        picker.videoMaximumDuration = 10.0 // 10 seconds max
        picker.videoQuality = .typeHigh
        picker.allowsEditing = true
        return picker
    }
    
    func updateUIViewController(_ uiViewController: UIImagePickerController, context: Context) {
        // No updates needed
    }
    
    func makeCoordinator() -> Coordinator {
        Coordinator(self)
    }
    
    class Coordinator: NSObject, UIImagePickerControllerDelegate, UINavigationControllerDelegate {
        let parent: VideoRecorderView
        
        init(_ parent: VideoRecorderView) {
            self.parent = parent
        }
        
        func imagePickerController(_ picker: UIImagePickerController, didFinishPickingMediaWithInfo info: [UIImagePickerController.InfoKey : Any]) {
            if let videoURL = info[.mediaURL] as? URL {
                // Validate duration using AVAsset
                let asset = AVAsset(url: videoURL)
                let duration = asset.duration.seconds
                
                if duration > 10.0 {
                    parent.onComplete(nil) // Will trigger error message in parent view
                } else {
                    parent.onComplete(videoURL)
                }
            } else {
                parent.onComplete(nil)
            }
            
            picker.dismiss(animated: true)
        }
        
        func imagePickerControllerDidCancel(_ picker: UIImagePickerController) {
            parent.onComplete(nil)
            picker.dismiss(animated: true)
        }
    }
}