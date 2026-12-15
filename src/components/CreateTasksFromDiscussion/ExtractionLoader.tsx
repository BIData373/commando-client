import { keyframes } from "@emotion/react"
import styled from "@emotion/styled"
import aiLoadingSvg from "src/assets/icons/ai-loading.svg"

/** The "extracting tasks" illustration, spinner and explanation. */
export function ExtractionLoader() {
	return (
		<LoaderContainer>
			<LoaderImage src={aiLoadingSvg} alt="" />
			<SpinnerRing />
			<LoaderTitle>אנחנו מחלצים את ההנחיות</LoaderTitle>
			<LoaderSubtext>
				התהליך עשוי לקחת כמה דקות,
				<br />
				נא לא לסגור את החלונית
			</LoaderSubtext>
		</LoaderContainer>
	)
}

const spin = keyframes`
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
`

const LoaderContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  gap: 16px;
`

const LoaderImage = styled.img`
  width: 88px;
  height: 100px;
`

const SpinnerRing = styled.div`
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: conic-gradient(
    from 0deg,
    rgba(var(--purple-accent-rgb), 0) 0deg,
    rgba(var(--purple-accent-rgb), 0.15) 60deg,
    #6866ff 200deg,
    #7604c8 310deg,
    rgba(118, 4, 200, 0) 360deg
  );
  animation: ${spin} 1.1s linear infinite;
  position: relative;

  &::after {
    content: '';
    position: absolute;
    inset: 4px;
    border-radius: 50%;
    background: var(--background);
  }
`

const LoaderTitle = styled.p`
  font-size: var(--fs-lg);
  font-weight: 500;
  color: var(--foreground);
  margin: 0;
  text-align: center;
`

const LoaderSubtext = styled.p`
  font-size: var(--fs-base);
  font-weight: 400;
  color: var(--text-color-2);
  margin: 0;
  direction: rtl;
  text-align: center;
  line-height: 24px;
`
