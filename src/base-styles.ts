import { css } from 'lit';

/**
 * The surface and the pieces every heating card draws: a state shape, a big value, a chip and a
 * status dot. A card adds its own layout and padding on top.
 */
export const baseStyles = css`
  :host {
    display: block;
    /* Without this the card's own height: 100% has nothing to fill in the sections grid. */
    height: 100%;
    /* The card owns its text colour: a shadow root does not inherit the page's ha-card styles. */
    color: var(--primary-text-color);
  }

  /*
   * In the sections view the card fills the rows it was given, with its content centred
   * vertically, as Home Assistant's own tile card does. In masonry its height stays automatic.
   */
  ha-card {
    display: flex;
    flex-direction: column;
    justify-content: center;
    box-sizing: border-box;
    height: 100%;
    font-size: 14px;
    line-height: 1.4;
    -webkit-font-smoothing: antialiased;
  }

  .shape {
    flex: none;
    display: grid;
    place-items: center;
    width: 42px;
    height: 42px;
    border-radius: 50%;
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
