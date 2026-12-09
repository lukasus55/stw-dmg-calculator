import Image from "next/image";
import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

export type ButtonVariant = "primary" | "secondary" | "cancel" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";
export type ButtonIconSide = "left" | "right";

interface BaseButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  iconUrl?: string;
  iconAlt?: string;
  iconSide?: ButtonIconSide;
  className?: string;
  children?: ReactNode;
}

export type ButtonAsButtonProps = BaseButtonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof BaseButtonProps> & {
    href?: undefined;
  };

export type ButtonAsLinkProps = BaseButtonProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof BaseButtonProps> & {
    href: string;
    disabled?: boolean;
  };

export type ButtonProps = ButtonAsButtonProps | ButtonAsLinkProps;

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-primary-foreground hover:opacity-90 active:opacity-80",
  secondary:
    "bg-surface-muted text-foreground hover:bg-border active:opacity-80",
  cancel:
    "bg-transparent text-muted border border-border hover:text-foreground hover:border-muted active:opacity-80",
  ghost:
    "bg-transparent text-muted hover:text-foreground hover:bg-surface-muted active:opacity-80",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-xs",
  md: "h-9 px-4 text-sm",
  lg: "h-10 px-5 text-sm",
};

const ICON_SIZE_PX: Record<ButtonSize, number> = {
  sm: 14,
  md: 16,
  lg: 16,
};

function renderIcon(
  icon: ReactNode | undefined,
  iconUrl: string | undefined,
  iconAlt: string,
  size: ButtonSize
) {
  if (icon) {
    return <span className="inline-flex shrink-0 items-center">{icon}</span>;
  }
  if (iconUrl) {
    const px = ICON_SIZE_PX[size];
    return (
      <Image
        src={iconUrl}
        alt={iconAlt}
        width={px}
        height={px}
        aria-hidden={iconAlt === "" ? true : undefined}
        className="shrink-0 object-contain"
      />
    );
  }
  return null;
}

export function Button({
  variant = "primary",
  size = "md",
  icon,
  iconUrl,
  iconAlt = "",
  iconSide = "left",
  className = "",
  children,
  ...rest
}: ButtonProps) {
  const isDisabled = "disabled" in rest && Boolean(rest.disabled);
  const classes = `inline-flex items-center justify-center gap-1.5 font-normal tracking-wide transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
    isDisabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
  } ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`;

  const iconNode = renderIcon(icon, iconUrl, iconAlt, size);
  const content = (
    <>
      {iconSide === "left" ? iconNode : null}
      {children ? <span>{children}</span> : null}
      {iconSide === "right" ? iconNode : null}
    </>
  );

  if ("href" in rest && typeof rest.href === "string") {
    const { href, ...linkProps } = rest;
    delete linkProps.disabled;
    return (
      <Link
        href={href}
        aria-disabled={isDisabled || undefined}
        className={classes}
        {...linkProps}
      >
        {content}
      </Link>
    );
  }

  const { type = "button", ...buttonProps } = rest as ButtonAsButtonProps;
  return (
    <button type={type} className={classes} {...buttonProps}>
      {content}
    </button>
  );
}
