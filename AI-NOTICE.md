# Background removal

MyWardrobe uses U²-Netp for local image segmentation. The browser downloads the
model and inference runtime on demand. No garment photo is uploaded to an
inference service by MyWardrobe.

- U²-Net authors: Xuebin Qin et al. Original project:
  https://github.com/xuebinqin/U-2-Net (Apache-2.0).
- ONNX model mirror: https://huggingface.co/edgetools/u2netp
  (Apache-2.0); verified at runtime using SHA-256.
- ONNX Runtime Web 1.20.1: https://github.com/microsoft/onnxruntime (MIT).
  Runtime assets are loaded from the versioned jsDelivr distribution.

The first use requires Internet and compatible WebAssembly support.
The result is a predicted mask and may require review. The original photograph
is retained locally when background removal succeeds.
