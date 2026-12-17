/*
 * From Uiverse.io by satyamchaudharydev - https://uiverse.io/satyamchaudharydev/quick-chicken-50
 * MIT License, Copyright (c) satyamchaudharydev (satyam)
 */
import './AnimatedButtonLabel.css'

export default function AnimatedButtonLabel({ children }) {
  return (
    <span className="uiverse-button-label">
      <span className="uiverse-button-label-actual">&nbsp;{children}&nbsp;</span>
      <span className="uiverse-button-label-hover" aria-hidden="true">
        &nbsp;{children}&nbsp;
      </span>
    </span>
  )
}
