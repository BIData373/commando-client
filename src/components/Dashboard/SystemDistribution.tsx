import styled from "@emotion/styled"
import { compact, isEmpty, keyBy, map, mapValues } from "lodash"
import { useMemo } from "react"
import { TbHelpCircle, TbUsersGroup } from "react-icons/tb"
import { DistributionTab, type TaskRowDto } from "src/api/model"
import { ContentLoader } from "src/components/ui/content-loader"
import { TEST_IDS } from "src/consts/test-ids"
import { useUserView } from "src/providers/UserViewProvider"
import { getTaskTags } from "src/utils/task-table-utils"
import addAssignee from "../../assets/icons/add-person.svg"
import subject from "../../assets/icons/subjects.svg"
import { EmptyCardState } from "../shared/EmptyCardState"
import { Button } from "../ui/button"
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "../ui/tooltip"

interface DistributionTabConfig {
	id: DistributionTab
	label: string
}

const TABS: DistributionTabConfig[] = [
	{ id: DistributionTab.load, label: "חלוקת עומסים" },
	{ id: DistributionTab.attention, label: "חלוקת קשב" },
]

const TabsDescription = {
	[DistributionTab.load]: {
		imgSrc: addAssignee,
		title: "טרם הוגדרו אחראים",
		description: "לא נמצאו אחראים כדי להציג נתונים",
	},
	[DistributionTab.attention]: {
		imgSrc: subject,
		title: "טרם הוגדרו נושאים",
		description: "ביצירת הנחיות ניתן לחלק אותם לנושאים,\nקטגוריות או מאמצים",
	},
}

const HEADER_LABELS = {
	[DistributionTab.load]: { name: "אחראי", count: "כמות הנחיות" },
	[DistributionTab.attention]: { name: "תגיות", count: "כמות הנחיות" },
}

function buildDistribution(
	tasks: TaskRowDto[],
	extractor: (item: TaskRowDto) => string | undefined | (string | undefined)[],
) {
	const counts = tasks.reduce<Record<string, number>>((acc, task) => {
		const raw = extractor(task)
		if (!raw) {
			return acc
		}

		const items = Array.isArray(raw) ? Array.from(new Set(raw)) : [raw]

		items.forEach((item) => {
			if (item) {
				acc[item] = (acc[item] ?? 0) + 1
			}
		})

		return acc
	}, {})

	return Object.entries(counts).sort(([, a], [, b]) => b - a)
}

interface SystemDistributionProps {
	onSetAssignees?: () => void
	tasks: TaskRowDto[]
	isLoading?: boolean
}

export default function SystemDistribution({
	onSetAssignees,
	tasks,
	isLoading,
}: SystemDistributionProps) {
	const { view, updateView } = useUserView()

	const activeTab = view.dashboard.distributionTab

	const assigneeDistribution = useMemo(
		() => buildDistribution(tasks, ({ assignee }) => assignee?.name),
		[tasks],
	)

	const tagDistribution = useMemo(
		() =>
			buildDistribution(tasks, ({ tags, source }) =>
				map([...tags, ...(source?.tags ?? [])], "name"),
			),
		[tasks],
	)

	const assigneeIdsByName = useMemo(
		() => mapValues(keyBy(compact(map(tasks, "assignee")), "name"), "id"),
		[tasks],
	)

	const tagIdsByName = useMemo(
		() => mapValues(keyBy(tasks.flatMap(getTaskTags), "name"), "id"),
		[tasks],
	)

	const activeData =
		activeTab === DistributionTab.load ? assigneeDistribution : tagDistribution

	const activeIdsByName =
		activeTab === DistributionTab.load ? assigneeIdsByName : tagIdsByName

	const tabDescription = TabsDescription[activeTab]

	const hasData = !isEmpty(activeData)

	const maxCount =
		hasData && activeData
			? Math.max(...activeData.map(([_, count]) => count), 1)
			: 1

	const headerLabels = HEADER_LABELS[activeTab]

	function handleTabClick(distributionTab: DistributionTab) {
		updateView({
			...view,
			dashboard: {
				...view.dashboard,
				distributionTab,
			},
		})
	}

	return (
		<Section data-testid={TEST_IDS.dashboard.distribution}>
			<TabsWrapper>
				<TabsHeader>
					{TABS.map((tab) => (
						<TabItem
							key={tab.id}
							data-testid={TEST_IDS.dashboard.distributionTab}
							data-entity-id={tab.id}
							data-active={tab.id === activeTab || undefined}
							$active={tab.id === activeTab}
							onClick={() => handleTabClick(tab.id)}
						>
							<TabTitle $active={tab.id === activeTab}>{tab.label}</TabTitle>
						</TabItem>
					))}

					<Tooltip>
						<TooltipTrigger asChild>
							<HelpIconWrapper>
								<TbHelpCircle size={16} />
							</HelpIconWrapper>
						</TooltipTrigger>
						<TooltipContent side="top" collisionPadding={12}>
							הנחיות שלא הסתיימו בלבד
						</TooltipContent>
					</Tooltip>
				</TabsHeader>
				<ContentPanel $hasData={hasData}>
					<ContentLoader isLoading={isLoading}>
						{hasData ? (
							<ChartWrapper>
								<ChartHeader>
									<HeaderLabel>{headerLabels.name}</HeaderLabel>
									<HeaderLabel>{headerLabels.count}</HeaderLabel>
								</ChartHeader>
								<BarList>
									{activeData.map(([name, count]) => (
										<BarRow
											key={name}
											data-testid={TEST_IDS.dashboard.distributionRow}
											data-entity-id={activeIdsByName[name]}
										>
											<TooltipProvider>
												<Tooltip>
													<TooltipTrigger asChild>
														<AssigneeName>{name}</AssigneeName>
													</TooltipTrigger>
													<TooltipContent>{name}</TooltipContent>
												</Tooltip>
											</TooltipProvider>
											<BarTrack>
												<BarFill $pct={(count / maxCount) * 100} />
											</BarTrack>
											<CountLabel>{count}</CountLabel>
										</BarRow>
									))}
								</BarList>
							</ChartWrapper>
						) : (
							<EmptyCardState
								imgSrc={tabDescription.imgSrc}
								title={tabDescription.title}
								description={tabDescription.description}
								action={
									activeTab === DistributionTab.load ? (
										<ActionButton
											data-testid={TEST_IDS.dashboard.distributionSetAssignees}
											variant="outline"
											onClick={onSetAssignees}
										>
											הגדרת מקבלי הנחיות
											<TbUsersGroup size={16} />
										</ActionButton>
									) : undefined
								}
							/>
						)}
					</ContentLoader>
				</ContentPanel>
			</TabsWrapper>
		</Section>
	)
}

const Section = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
  width: 450px;
  flex-shrink: 0;
  align-self: stretch;
  justify-self: end;

  @media (max-width: 1300px) {
    grid-column: 2;
    grid-row: 2;
    width: 100%;
    flex-shrink: 1;
  }
`

const TabsWrapper = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
`

const TabsHeader = styled.div`
  display: flex;
  gap: 2px;
  position: relative;
  z-index: 2;
`

const TabItem = styled.button<{ $active: boolean }>`
  height: 46px;
  padding: 8px 16px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  border-bottom-color: ${({ $active }) =>
		$active ? "var(--background)" : "var(--border)"};
  border-radius: 6px 6px 0 0;
  background: ${({ $active }) =>
		$active ? "var(--background)" : "transparent"};
  opacity: ${({ $active }) => ($active ? 1 : 0.5)};
  cursor: pointer;
  margin-bottom: -1px;
  transition: opacity 0.15s;
`

const TabTitle = styled.span<{ $active: boolean }>`
  font-size: 15px;
  font-weight: 400;
  color: var(--foreground);
`

const HelpIconWrapper = styled.span`
  margin-inline-start: auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--text-color-400);
  padding: 0.8rem;
  flex-shrink: 0;
`

const ContentPanel = styled.div<{ $hasData?: boolean }>`
  flex: 1;
  background: var(--background);
  border-radius: 8px;
  border-start-start-radius: 0;
  display: flex;
  align-items: ${({ $hasData }) => ($hasData ? "flex-start" : "center")};
  justify-content: center;
  position: relative;
  z-index: 1;
  direction: ltr;
`

const ChartWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px 20px 20px;
  width: 100%;
  direction: rtl;
`

const ChartHeader = styled.div`
  display: flex;
  justify-content: space-between;
`

const HeaderLabel = styled.span`
  font-size: var(--fs-base);
  color: var(--sea-ink-soft);
`

const BarList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 324px;
  padding: 5px 15px;
  overflow-y: auto;
  direction: ltr;
`

const BarRow = styled.div`
  display: flex;
  align-items: center;
  gap: 18px;
  direction: rtl;
`

const AssigneeName = styled.span`
  font-size: var(--fs-base);
  color: var(--sea-ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  width: 120px;
  flex-shrink: 0;
`

const CountLabel = styled.span`
  font-size: var(--fs-base);
  color: var(--sea-ink);
  width: 24px;
  text-align: end;
  flex-shrink: 0;
`

const BarTrack = styled.div`
  flex: 1;
  height: 8px;
  background: rgba(0, 0, 0, 0.04);
  border-radius: 4px;
  overflow: hidden;
  position: relative;
`

const BarFill = styled.div<{ $pct: number }>`
  position: absolute;
  inset-inline-end: 0;
  height: 100%;
  width: ${({ $pct }) => $pct}%;
  background: #bae0ff;
`

const ActionButton = styled(Button)`
  color: var(--text-color-2);
  font-size: var(--fs-btn);
  font-weight: 400;
  cursor: pointer;
`
