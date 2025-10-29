// Jest setup file
// This file runs before each test suite

// Global test setup
global.console = {
  ...console,
  // Suppress console.log during tests (optional)
  // log: jest.fn(),
  // error: jest.fn(),
  // warn: jest.fn(),
};