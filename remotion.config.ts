import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(92);
Config.setOverwriteOutput(true);
// Rendering many hand-drawn SVG layers is CPU-bound; leave one core free for the encoder.
Config.setConcurrency(null);
