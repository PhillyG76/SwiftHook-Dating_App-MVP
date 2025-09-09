import SwiftUI
import UIKit

struct ImagePicker: UIViewControllerRepresentable {
    let onComplete: (URL?) -> Void
    
    func makeUIViewController(context: Context) -> UIImagePickerController {
        let picker = UIImagePickerController()
        picker.delegate = context.coordinator
        picker.sourceType = .photoLibrary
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
        let parent: ImagePicker
        
        init(_ parent: ImagePicker) {
            self.parent = parent
        }
        
        func imagePickerController(_ picker: UIImagePickerController, didFinishPickingMediaWithInfo info: [UIImagePickerController.InfoKey : Any]) {
            if let image = info[.editedImage] as? UIImage ?? info[.originalImage] as? UIImage {
                // Save to temporary directory
                let tempDir = FileManager.default.temporaryDirectory
                let filename = UUID().uuidString + ".jpg"
                let tempURL = tempDir.appendingPathComponent(filename)
                
                if let data = image.jpegData(compressionQuality: 0.8) {
                    try? data.write(to: tempURL)
                    parent.onComplete(tempURL)
                } else {
                    parent.onComplete(nil)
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