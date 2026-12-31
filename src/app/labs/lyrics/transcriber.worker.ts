import { env, pipeline, type AutomaticSpeechRecognitionPipeline } from '@huggingface/transformers';

// A public, Apache-2.0 licensed conversion of the multilingual Whisper tiny model.
// This revision is pinned so the exact model is reproducible.
const MODEL = 'Xenova/whisper-tiny';
const REVISION = '5332fcc35e32a33b86612b9a57a89be7906102b1';
env.allowLocalModels = false;
env.useBrowserCache = true;
if (env.backends.onnx.wasm) {
  env.backends.onnx.wasm.numThreads = 1;
  env.backends.onnx.wasm.proxy = false;
}
type Progress = { status: string; file?: string; progress?: number };
const loadASR = pipeline as unknown as (task: 'automatic-speech-recognition', model: string, options: {revision: string; dtype: 'q8'; device: 'wasm'; progress_callback: (progress: Progress) => void}) => Promise<AutomaticSpeechRecognitionPipeline>;
let transcriber: AutomaticSpeechRecognitionPipeline | null = null;

self.onmessage = async (event: MessageEvent<{ samples: Float32Array; language: string }>) => {
  try {
    if (!transcriber) {
      transcriber = await loadASR('automatic-speech-recognition', MODEL, {
        revision: REVISION,
        dtype: 'q8',
        device: 'wasm',
        progress_callback: progress => {
          if (progress.status === 'progress') {
            self.postMessage({ type: 'progress', message: `Downloading ${progress.file} (${Math.round(progress.progress ?? 0)}%)` });
          } else if (progress.status === 'initiate') {
            self.postMessage({ type: 'progress', message: `Preparing ${progress.file}…` });
          }
        },
      });
    }
    self.postMessage({ type: 'progress', message: 'Recognizing speech on your device…' });
    const result = await transcriber(event.data.samples, {
      chunk_length_s: 30,
      stride_length_s: 5,
      return_timestamps: true,
      task: 'transcribe',
      language: event.data.language,
    });
    const output = Array.isArray(result) ? result[0] : result;
    self.postMessage({ type: 'result', chunks: output.chunks ?? [] });
  } catch (error) {
    self.postMessage({ type: 'error', message: error instanceof Error ? error.message : 'On-device speech recognition failed.' });
  }
};
