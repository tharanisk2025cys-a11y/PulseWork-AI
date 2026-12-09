
import { render, screen } from "@testing-library/react";

function TestComponent() {
  return <h1>PulseWorks AI Frontend Test</h1>;
}

describe("Frontend Testing Setup", () => {
  test("should render a React component successfully", () => {
    render(<TestComponent />);

    expect(
      screen.getByText("PulseWorks AI Frontend Test")
    ).toBeInTheDocument();
  });
});
