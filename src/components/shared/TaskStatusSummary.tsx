import styled from "@emotion/styled"
import type { StatusTaskCount } from "src/functions/status-counts"

interface TaskStatusSummaryProps {
	statusCounts: StatusTaskCount[]
	"data-testid"?: string
}

/** A colored dot, count and name per status: the discussion KPI. */
export function TaskStatusSummary({
	statusCounts,
	"data-testid": testId,
}: TaskStatusSummaryProps) {
	return (
		<StatusRow data-testid={testId}>
			{statusCounts.map((status) => (
				<StatusItem key={status.id} data-entity-id={status.id}>
					<StatusDot $color={status.color} />
					<StatusCount>{status.count}</StatusCount>
					<StatusName>{status.name}</StatusName>
				</StatusItem>
			))}
		</StatusRow>
	)
}

const StatusRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  column-gap: 16px;
`

const StatusItem = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
`

const StatusDot = styled.span<{ $color: string }>`
  width: 8px;
  height: 8px;
  flex-shrink: 0;
  border-radius: 50%;
  background: ${({ $color }) => $color};
`

const StatusCount = styled.span`
  font-size: var(--fs-btn);
  font-weight: 500;
  line-height: 22px;
  color: var(--text-color);
`

const StatusName = styled.span`
  font-size: var(--fs-sm);
  line-height: 20px;
  color: var(--text-color);
  white-space: nowrap;
`
