# Testing Guide

Comprehensive testing setup for Tent Configurator with Jest, React Testing Library, and integration tests.

## Setup

### Installation

Testing dependencies are already installed:

```bash
npm install --save-dev jest @testing-library/react @testing-library/jest-dom \
  ts-jest jest-environment-jsdom @types/jest
```

### Configuration Files

- `jest.config.ts` - Jest configuration
- `jest.setup.ts` - Test environment setup
- `src/__mocks__/fileMock.ts` - Mock asset files

## Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage report
npm run test:coverage

# Debug tests in Node inspector
npm run test:debug
```

## Test Structure

```
src/
├── services/
│   └── pricingService.test.ts      # Service unit tests
├── utils/
│   └── configurationUtils.test.ts  # Utility unit tests
├── store/
│   └── cartStore.test.ts           # Store tests
├── components/
│   ├── cart/
│   │   └── AddToCart.test.tsx      # Component tests
│   └── pricing/
│       └── PricingPanel.test.tsx   # Component tests
└── __tests__/
    ├── setup.ts                    # Test utilities
    └── integration.test.ts         # Integration tests
```

## Test Types

### Unit Tests

Test individual functions and classes in isolation.

```typescript
// pricingService.test.ts
describe('pricingService', () => {
  describe('calculatePrice', () => {
    it('should return base price when no customizations', async () => {
      const pricing = await pricingService.calculatePrice(variant, config);
      expect(pricing.total).toBe(100);
    });
  });
});
```

**Key principles:**
- One describe block per function/method
- One it block per behavior
- Use beforeEach for setup
- Mock external dependencies
- Test edge cases

### Component Tests

Test React components using React Testing Library.

```typescript
// AddToCart.test.tsx
describe('AddToCart Component', () => {
  it('should render add to cart button', () => {
    render(<AddToCart />);
    const button = screen.getByRole('button', { name: /add to cart/i });
    expect(button).toBeInTheDocument();
  });

  it('should handle quantity increment', async () => {
    render(<AddToCart />);
    const incrementBtn = screen.getByRole('button', { name: /increase/i });
    fireEvent.click(incrementBtn);
    
    await waitFor(() => {
      expect(screen.getByDisplayValue('2')).toBeInTheDocument();
    });
  });
});
```

**Best practices:**
- Query by accessible roles/labels (not implementation details)
- Test user interactions (clicks, input)
- Use screen for DOM queries
- Test side effects and state changes
- Mock stores and external dependencies

### Integration Tests

Test complete workflows combining multiple components/services.

```typescript
// integration.test.ts
describe('Integration: Add to Cart Workflow', () => {
  it('should calculate price for configured product', async () => {
    const product = createMockProduct();
    const variant = product.variants[0];
    const config = createMockConfiguration({ elements: [...] });
    
    const pricing = await pricingService.calculatePrice(variant, config);
    
    expect(pricing.total).toBe(145);
  });
});
```

## Writing Tests

### Test Template

```typescript
describe('Feature/Component/Service Name', () => {
  // Setup
  beforeEach(() => {
    jest.clearAllMocks();
    // Initialize mocks
  });

  // Cleanup
  afterEach(() => {
    // Cleanup if needed
  });

  describe('specific method/behavior', () => {
    it('should do something specific', async () => {
      // Arrange
      const input = setupTestData();

      // Act
      const result = functionUnderTest(input);

      // Assert
      expect(result).toEqual(expected);
    });

    it('should handle edge case', () => {
      const edgeCase = setupEdgeCase();
      expect(() => functionUnderTest(edgeCase)).not.toThrow();
    });
  });
});
```

### Testing Async Operations

```typescript
it('should fetch and calculate pricing', async () => {
  // Act
  const pricing = await pricingService.calculatePrice(variant, config);

  // Assert
  expect(pricing.total).toBe(100);
});
```

### Testing User Interactions

```typescript
it('should update quantity on button click', async () => {
  render(<AddToCart />);
  
  // Act
  const button = screen.getByRole('button', { name: /increase/i });
  fireEvent.click(button);

  // Assert
  await waitFor(() => {
    expect(screen.getByDisplayValue('2')).toBeInTheDocument();
  });
});
```

### Mocking Stores

```typescript
jest.mock('../../store/configStore');

beforeEach(() => {
  (useConfigStore as jest.Mock).mockReturnValue({
    configuration: mockConfiguration,
    product: mockProduct,
    addElement: jest.fn(),
  });
});
```

### Mocking Services

```typescript
jest.mock('../../services/pricingService');

beforeEach(() => {
  (pricingService.calculatePrice as jest.Mock).mockResolvedValue({
    basePrice: 100,
    total: 100,
  });
});
```

## Test Utilities

### Mock Factories

Located in `src/__tests__/setup.ts`:

```typescript
import { 
  createMockVariant, 
  createMockProduct, 
  createMockConfiguration 
} from '../__tests__/setup';

const product = createMockProduct();
const config = createMockConfiguration({ elements: [...] });
```

### Custom Render

Create a custom render wrapper for providers:

```typescript
// src/__tests__/render.tsx
import { ReactElement } from 'react';
import { render as rtlRender } from '@testing-library/react';

function render(ui: ReactElement) {
  return rtlRender(<TestWrapper>{ui}</TestWrapper>);
}

export * from '@testing-library/react';
export { render };
```

## Coverage

### Generate Coverage Report

```bash
npm run test:coverage
```

This generates:
- `coverage/lcov-report/index.html` - HTML report
- `coverage/coverage-final.json` - JSON data

### Coverage Thresholds

Current thresholds in `jest.config.ts`:

```typescript
coverageThreshold: {
  global: {
    branches: 70,
    functions: 70,
    lines: 70,
    statements: 70,
  },
}
```

Adjust as needed for your project.

## Common Patterns

### Testing Conditional Rendering

```typescript
it('should show disabled button when no config', () => {
  (useConfigStore as jest.Mock).mockReturnValue({
    configuration: null,
  });

  render(<AddToCart />);
  
  expect(screen.getByRole('button')).toBeDisabled();
});
```

### Testing Error Handling

```typescript
it('should show error message on failure', async () => {
  (pricingService.calculatePrice as jest.Mock).mockRejectedValue(
    new Error('API Error')
  );

  render(<PricingPanel />);
  
  await waitFor(() => {
    expect(screen.getByText(/error/i)).toBeInTheDocument();
  });
});
```

### Testing Form Input

```typescript
it('should update input value', () => {
  render(<QuantityInput />);
  
  const input = screen.getByRole('spinbutton');
  fireEvent.change(input, { target: { value: '5' } });
  
  expect(input).toHaveValue(5);
});
```

## Debugging Tests

### Log Rendered DOM

```typescript
import { screen, debug } from '@testing-library/react';

render(<Component />);
debug(); // Logs the entire DOM
```

### Run Single Test

```bash
npm test -- AddToCart.test.tsx
```

### Run Tests Matching Pattern

```bash
npm test -- --testNamePattern="should calculate"
```

### Debug Mode

```bash
npm run test:debug

# Then open chrome://inspect in Chrome
```

## Best Practices

### ✅ Do

- Write tests that describe behavior, not implementation
- Use semantic queries (getByRole, getByLabelText)
- Test user interactions, not state
- Keep tests focused and independent
- Use descriptive test names
- Mock external dependencies
- Use beforeEach for common setup
- Test edge cases and error scenarios

### ❌ Don't

- Test implementation details
- Use CSS selectors or className queries
- Test internal state directly
- Create interdependent tests
- Use vague test names
- Leave console.log() in tests
- Test the testing library itself
- Create huge test blocks

## Troubleshooting

### "Cannot find module" errors

**Problem**: Import paths don't resolve in tests

**Solution**: Check moduleNameMapper in jest.config.ts:

```typescript
moduleNameMapper: {
  '\\.(css|less)$': 'identity-obj-proxy',
}
```

### "act() warning"

**Problem**: State updates not wrapped in act()

**Solution**: Use waitFor or act() from testing library:

```typescript
await waitFor(() => {
  expect(screen.getByText('Done')).toBeInTheDocument();
});
```

### Mock not working

**Problem**: Mock not being used in test

**Solution**: Clear mocks in beforeEach:

```typescript
beforeEach(() => {
  jest.clearAllMocks();
});
```

### Test timeout

**Problem**: Test takes too long and times out

**Solution**: Increase timeout or check for infinite loops:

```typescript
it('should complete', async () => {
  // ...
}, 10000); // 10 second timeout
```

## CI/CD Integration

### GitHub Actions Example

```yaml
name: Tests
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
      - run: npm install
      - run: npm test -- --coverage
      - uses: codecov/codecov-action@v2
```

### Pre-commit Hook

```bash
#!/bin/bash
# .git/hooks/pre-commit

npm test -- --bail
if [ $? -ne 0 ]; then
  echo "Tests failed. Commit aborted."
  exit 1
fi
```

## Resources

- [Jest Documentation](https://jestjs.io/)
- [React Testing Library Docs](https://testing-library.com/react)
- [Testing Best Practices](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)
- [Jest Cheat Sheet](https://github.com/sapegin/jest-cheat-sheet)

## Roadmap

Future testing improvements:
- [ ] E2E tests with Cypress
- [ ] Performance testing
- [ ] Visual regression testing
- [ ] Accessibility testing (jest-axe)
- [ ] Snapshot testing for components
- [ ] API mocking with MSW

---

**Happy testing! 🧪**
