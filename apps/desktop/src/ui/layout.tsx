import type { HTMLAttributes, ReactNode } from "react";

import { cx } from "./cx";
import { Icon, Ornament, type IconName } from "./Icon";

export interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: "div" | "section" | "article";
  compact?: boolean;
}

export function Card({ as: Tag = "div", compact, className, children, ...rest }: CardProps) {
  return (
    <Tag className={cx("tf-card", compact && "tf-card--compact", className)} {...rest}>
      {children}
    </Tag>
  );
}

export interface SiteHeaderProps {
  name: string;
  logoSrc?: string;
  homeLabel?: string;
  languageLabel?: string;
  languageCode?: string;
  onLanguage?: () => void;
  actions?: ReactNode;
  className?: string;
}

/** The brand is a name, not a link: the app has one page flow and no site to go home to. */
export function SiteHeader({ name, logoSrc, homeLabel, languageLabel, languageCode, onLanguage, actions, className }: SiteHeaderProps) {
  return (
    <header className={cx("tf-header", className)}>
      <div className="tf-container tf-header-inner">
        <span className="tf-brand" aria-label={homeLabel}>
          {logoSrc ? <img className="tf-brand-logo" src={logoSrc} alt="" width={40} height={40} /> : null}
          <span className="tf-brand-name">{name}</span>
        </span>
        {languageLabel ? (
          <button type="button" className="tf-pill" onClick={onLanguage} lang={languageCode}>
            <Icon name="translate" size={16} />
            <span>{languageLabel}</span>
          </button>
        ) : null}
        {actions}
      </div>
    </header>
  );
}

export interface SiteFooterProps {
  name: string;
  text?: ReactNode;
  links?: { icon: IconName; label: string; href?: string }[];
  linksLabel?: string;
  sourceLabel?: string;
  sourceHref?: string;
  className?: string;
}

export function SiteFooter({ name, text, links, linksLabel, sourceLabel, sourceHref, className }: SiteFooterProps) {
  return (
    <footer className={cx("tf-footer", className)}>
      <div className="tf-container tf-footer-inner">
        <p>
          <span className="tf-brand-name">{name}</span>
          {text}
        </p>
        {links?.length ? (
          <ul className="tf-social" role="list" aria-label={linksLabel}>
            {links.map((link) => (
              <li key={link.label}>
                <a href={link.href} title={link.label} aria-label={link.label}>
                  <Icon name={link.icon} size={20} />
                </a>
              </li>
            ))}
          </ul>
        ) : null}
        {sourceLabel ? (
          <a className="tf-footer-link" href={sourceHref}>
            <Icon name="code" size={16} />
            <span>{sourceLabel}</span>
          </a>
        ) : null}
      </div>
    </footer>
  );
}

export interface HeroProps {
  title: ReactNode;
  lead?: ReactNode;
  variant?: "home" | "tool";
  crumb?: string;
  crumbHref?: string;
  highlights?: { icon: IconName; label: string }[];
  ornament?: boolean;
  className?: string;
}

export function Hero({ title, lead, variant, crumb, crumbHref, highlights, ornament = true, className }: HeroProps) {
  return (
    <section className={cx(variant === "tool" ? "tf-title" : "tf-hero", className)}>
      <div className="tf-container">
        {crumb ? (
          <p className="tf-crumbs">
            <a href={crumbHref}>{crumb}</a>
          </p>
        ) : null}
        <h1>{title}</h1>
        {lead ? <p className="tf-lead">{lead}</p> : null}
        {ornament ? <Ornament /> : null}
        {highlights?.length ? (
          <ul className="tf-highlights" role="list">
            {highlights.map((item) => (
              <li key={item.label}>
                <Icon name={item.icon} size={24} />
                <span>{item.label}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
