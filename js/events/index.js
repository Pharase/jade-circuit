// All life events in one list. To add a group, write a file like childhood.js and add it here.
import childhood from './childhood.js';
import youth from './youth.js';
import adult from './adult.js';
import elder from './elder.js';
import paths from './paths.js';
import dark from './dark.js';

export const EVENTS = [...childhood, ...youth, ...adult, ...elder, ...paths, ...dark];
