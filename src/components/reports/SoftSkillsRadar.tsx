
"use client"

import { PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, RadarChart } from "recharts"
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { mockReportData } from "@/data/mockReportData"

const chartConfig = {
  score: {
    label: "Pontuação",
    color: "#8B5CF6", // Cor mais clara para melhor visibilidade
  },
} satisfies ChartConfig

export function SoftSkillsRadar() {
  return (
    <ChartContainer
      config={chartConfig}
      className="mx-auto aspect-square h-[300px]"
    >
      <RadarChart data={mockReportData.softSkills}>
        <ChartTooltip
          cursor={false}
          content={<ChartTooltipContent indicator="line" />}
        />
        <PolarAngleAxis dataKey="subject" />
        <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
        <PolarGrid />
        <Radar
          dataKey="A"
          stroke="var(--color-score)"
          fill="var(--color-score)"
          fillOpacity={0.6}
          name="Pontuação"
        />
      </RadarChart>
    </ChartContainer>
  )
}

export default SoftSkillsRadar;
