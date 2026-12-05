import { setFrame } from '../geo';

// The Shorts are vertical: every kit component reads W and H from geo.ts, so set them before anything renders.
setFrame(1080, 1920);
