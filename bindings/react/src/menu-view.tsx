export function MenuCheckIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3.53564 8.17857L6.39279 11.75L12.4642 4.25" />
    </svg>
  );
}

export type MenuViewProps = {
  highlighted?: boolean;
};

export function MenuView({ highlighted = false }: MenuViewProps) {
  return (
    <div data-component="menu" data-slot="select-content">
      <div data-slot="select-listbox" role="listbox">
        <div
          data-component="menu-item"
          role="option"
          aria-selected={highlighted ? "true" : "false"}
          data-selected=""
          {...(highlighted ? { "data-highlighted": "" } : {})}
        >
          <div data-slot="menu-item-content">Open</div>
          <span data-slot="menu-item-indicator" data-checked="" aria-hidden="true">
            <MenuCheckIcon />
          </span>
        </div>
        <div data-component="menu-item" role="option" aria-selected="false">
          <div data-slot="menu-item-content">Matched</div>
          <span data-slot="menu-item-indicator" aria-hidden="true">
            <MenuCheckIcon />
          </span>
        </div>
      </div>
    </div>
  );
}
