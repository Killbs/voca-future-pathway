import { render, screen } from "@testing-library/react";
import Logo from "./Logo";

describe("Logo", () => {
  it("renderiza as versões clara e escura do logo com texto alternativo", () => {
    render(<Logo className="h-9" />);
    const imgs = screen.getAllByAltText("Seu Futuro");
    expect(imgs).toHaveLength(2);
    expect(imgs[0]).toHaveAttribute("src", "/logo-seu-futuro.png");
    expect(imgs[0]).toHaveClass("dark:hidden");
    expect(imgs[1]).toHaveAttribute("src", "/logo-seu-futuro-dark.png");
    expect(imgs[1]).toHaveClass("hidden", "dark:block");
  });

  it("aplica a classe de tamanho recebida no contêiner", () => {
    const { container } = render(<Logo className="h-9" />);
    expect(container.firstChild).toHaveClass("h-9");
  });
});
