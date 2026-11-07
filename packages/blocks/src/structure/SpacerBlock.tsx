import type { BlockComponentProps } from "../types";

const sizes = [
  { id: "sm", label: "Petit" },
  { id: "md", label: "Moyen" },
  { id: "lg", label: "Grand" },
] as const;

export function SpacerBlock({ props, editing, active, onChangeProp, onEditStart }: BlockComponentProps) {
  const size = props.size === "sm" || props.size === "lg" ? props.size : "md";

  return (
    <div className={`ns-block ns-block--spacer is-${size}`}>
      {editing && active ? (
        <div className="ns-spacer-choices" role="group" aria-label="Hauteur de l’espace">
          {sizes.map((option) => (
            <button
              key={option.id}
              type="button"
              aria-pressed={size === option.id}
              onMouseDown={(event) => event.stopPropagation()}
              onClick={(event) => {
                event.stopPropagation();
                onEditStart?.();
                onChangeProp?.("size", option.id);
              }}
            >
              {option.label}
            </button>
          ))}
        </div>
      ) : editing ? (
        <span className="ns-block__spacer-label">Espace</span>
      ) : null}
    </div>
  );
}
