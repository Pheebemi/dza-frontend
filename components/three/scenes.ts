// Every scene goes through this one module so three.js is bundled, downloaded
// and cached once. Importing the scenes separately gives each its own copy.
export { default as HeroScene } from './HeroScene';
export { default as LessonScene } from './LessonScene';
export { default as SoloScene } from './SoloScene';
