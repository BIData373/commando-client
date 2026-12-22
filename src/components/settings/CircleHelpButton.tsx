import styled from "@emotion/styled"
import { CircleHelp } from "lucide-react"
import { TEST_IDS } from "../../consts/test-ids"

interface CircleHelpButtonProps {
	onClick?(): void
}

export function CircleHelpButton({ onClick }: CircleHelpButtonProps) {
	return (
		<StyledCircleHelpButton
			onClick={onClick}
			data-testid={TEST_IDS.shared.helpButton}
		>
			<CircleHelp size={16} />
		</StyledCircleHelpButton>
	)
}

const StyledCircleHelpButton = styled.span`
	display: flex;
	justify-content: center;
	align-items: center;
	background: white;
	border-radius: 50%;
	height: 24px;
	width: 24px;
	cursor: pointer;
	box-shadow: var(--shadow-md);
	transition: box-shadow 200ms;

	&:hover {
		box-shadow: var(--shadow-2xl);
	}
`
