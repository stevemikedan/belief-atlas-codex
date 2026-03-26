import { screen } from "@testing-library/react";
import { TruthStateBadge } from "./TruthStateBadge";
import { renderWithProviders } from "../test/test-utils";

describe("TruthStateBadge", () => {
  it("renders the current truth state as visible text", () => {
    renderWithProviders(<TruthStateBadge truthState="canonical" />);

    expect(screen.getByText("canonical")).toBeInTheDocument();
  });
});
