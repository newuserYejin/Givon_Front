import { Alert, Timeline } from 'antd'
import type { DonationStatus } from '@/types/donation'

const stageLabels: Record<DonationStatus['stage'], string> = {
  selection: '선택 대기',
  preparing: '포장 준비',
  picked_up: '수거 완료',
  delivered: '전달 완료',
  completed: '완료',
}

type StatusTimelineProps = {
  status?: DonationStatus
}

export const StatusTimeline = ({ status }: StatusTimelineProps) => {
  if (!status) {
    return (
      <Alert
        type="info"
        showIcon
        className="border border-[var(--givon-line)] bg-white text-slate-700 !bg-[var(--givon-mint)]"
        message="상태 정보가 없습니다."
        description="기부를 완료하면 접수와 포장 준비 상태가 여기에 표시됩니다."
      />
    )
  }

  return (
    <div className="space-y-4">
      <Alert
        type="success"
        showIcon
        className="border border-[var(--givon-line)] bg-white text-slate-700 !bg-[var(--givon-mint)]"
        message={`현재 상태: ${stageLabels[status.stage] ?? status.stage}`}
        description={status.note}
      />
      <Timeline
        mode="left"
        items={status.history.map((item) => ({
          children: (
            <div className="pb-1">
              <div className="text-sm font-medium text-slate-900">{item.label}</div>
              <div className="text-sm text-[var(--givon-muted)]">{item.detail}</div>
              <div className="mt-1 text-xs text-[var(--givon-muted)]">{new Date(item.at).toLocaleString('ko-KR')}</div>
            </div>
          ),
        }))}
      />
    </div>
  )
}
