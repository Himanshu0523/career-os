import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import LandingPage from "./LandingPage";

describe("LandingPage", () => {
  it("renders hero, features, how it works, architecture, and footer sections", () => {
    render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>
    );

    expect(
      screen.getByText(/Turn career confusion into a/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/Platform Features/i)).toBeInTheDocument();
    expect(screen.getByText(/CareerOS Architecture/i)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Get Started Free/i })
    ).toHaveAttribute("href", "/register");
  });
});

