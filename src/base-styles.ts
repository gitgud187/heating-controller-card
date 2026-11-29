import { css } from 'lit';

/**
 * The surface and the pieces every heating card draws: a state shape, a big value, a chip and a
 * status dot. A card adds its own layout and padding on top.
 */
export const baseStyles = css`
  :host {
    display: block;
    /* The card owns its text colour: a shadow root does not inherit the page's ha-card styles. */
    color: var(--primary-text-color);
  }

  /*
   * In the sections view (Home Assistant sets layout="grid" on the card) the card fills the rows
   * it was given, content centred, as the tile and Mushroom cards do. Elsewhere its height
   * follows its content.
   */
  :host([layout='grid']) {
    height: 100%;
  }

  :host([layout='grid']) ha-card {
    height: 100%;
  }

  ha-card {
    display: flex;
    flex-direction: column;
    justify-content: center;
    box-sizing: border-box;
    font-size: 14px;
    line-height: 1.4;
    -webkit-font-smoothing: antialiased;
  }

  /* Anything that runs a tap, hold or double tap action. */
  .actionable {
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    -webkit-user-select: none;
    user-select: none;
  }

  .actionable:focus-visible {
    outline: 2px solid rgb(var(--rgb-primary-color, 3, 169, 244));
    outline-offset: 2px;
    border-radius: 6px;
  }

  .shape {
    flex: none;
    display: grid;
    place-items: center;
    width: 42px;
    height: 42px;
    /* Mushroom's icon variable, so a Mushroom theme shapes these too. */
    border-radius: var(--mush-icon-border-radius, 50%);
    background: rgba(var(--c), 0.16);
    color: rgb(var(--c));
  }

  .shape svg {
    width: 22px;
    height: 22px;
    fill: currentColor;
  }

  .shape.small {
    width: 34px;
    height: 34px;
  }

  .shape.small svg {
    width: 18px;
    height: 18px;
  }

  .hero {
    display: flex;
    align-items: baseline;
    gap: 2px;
    font-variant-numeric: tabular-nums;
  }

  .hero b {
    font-size: 1.5rem;
    font-weight: 500;
    line-height: 1;
  }

  .hero small {
    font-size: 0.8rem;
    color: var(--secondary-text-color);
  }

  .chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 10px;
    border-radius: 8px;
    font-size: 0.8rem;
    font-weight: 500;
    background: rgba(var(--c), 0.14);
    color: rgb(var(--c));
  }

  .chip svg {
    width: 15px;
    height: 15px;
    fill: currentColor;
  }

  .empty {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px;
    border-radius: 10px;
    background: var(--secondary-background-color);
  }

  .empty-title {
    font-size: 0.86rem;
    font-weight: 500;
  }

  .empty-sub {
    margin-top: 2px;
    font-size: 0.75rem;
    color: var(--secondary-text-color);
  }

  .dot {
    display: inline-block;
    width: 7px;
    height: 7px;
    margin-right: 6px;
    border-radius: 50%;
    background: rgb(var(--c));
    vertical-align: 1px;
  }
`;
