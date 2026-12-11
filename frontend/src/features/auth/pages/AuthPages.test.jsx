import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import LoginPage from "./LoginPage";
import RegisterPage from "./RegisterPage";
import { AuthContext } from "../../../context/useAuth";

describe("Auth Pages", () => {
  const mockLogin = vi.fn();
  const mockRegister = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  function renderWithAuth(ui) {
    return render(
      <AuthContext.Provider
        value={{
          user: null,
          loading: false,
          isAuthenticated: false,
          login: mockLogin,
          register: mockRegister,
          logout: vi.fn(),
          refreshUser: vi.fn(),
        }}
      >
        <MemoryRouter>{ui}</MemoryRouter>
      </AuthContext.Provider>
    );
  }

  it("renders LoginPage and submits credentials", async () => {
    mockLogin.mockResolvedValue({ id: "user-1", full_name: "Alex Rivera" });
    renderWithAuth(<LoginPage />);

    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: "alex@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: "StrongPassword123!" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: /^Sign In$/i })
    );

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith({
        email: "alex@example.com",
        password: "StrongPassword123!",
      });
    });
  });

  it("renders RegisterPage with password strength check and submits", async () => {
    mockRegister.mockResolvedValue({ id: "user-1" });
    renderWithAuth(<RegisterPage />);

    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: "Alex Rivera" },
    });
    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: "alex@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
          target: { value: "StrongPassword123!" },
        });
        fireEvent.change(screen.getByLabelText(/Target Career Track/i), {
              target: { value: "Full-Stack Engineer" },
            });
            fireEvent.change(screen.getByLabelText(/Confirm Password/i), {
              target: { value: "StrongPassword123!" },
            });
            fireEvent.change(
                  screen.getByRole("checkbox", { name: /I agree to the Terms/i }),
                  { target: { checked: true } }
                );
                expect(screen.getByRole("checkbox")).toBeChecked();

                expect(screen.getByText(/Strong password/i)).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /^Create Account$/i })
    );

    await waitFor(() => {
      expect(mockRegister).toHaveBeenCalledWith({
              full_name: "Alex Rivera",
              email: "alex@example.com",
              password: "StrongPassword123!",
              confirm_password: "StrongPassword123!",
              career_track: "Full-Stack Engineer",
            });
    });
  });
});

