import '@testing-library/jest-dom';
// eslint-disable-next-line no-undef
global.React = require("react");

// Mock window.matchMedia for CSS media queries
// Object.defineProperty(window, 'matchMedia', {
//   writable: true,
//   value: (query) => ({
//     matches: false,
//     media: query,
//     onchange: null,
//     addListener: () => {}, // Deprecated
//     removeListener: () => {}, // Deprecated
//     addEventListener: () => {},
//     removeEventListener: () => {},
//     dispatchEvent: () => {},
//   }),
// });
