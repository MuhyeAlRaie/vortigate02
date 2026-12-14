import {Config} from '@remotion/cli/config';

// WebGL without a GPU: ANGLE + SwiftShader keeps Three.js scenes rendering
// identically on any machine. With a GPU you can try 'angle' for speed.
Config.setChromiumOpenGlRenderer('swangle');
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
Config.setCodec('h264');
Config.setPixelFormat('yuv420p');
Config.setCrf(16);
Config.setConcurrency(2);
