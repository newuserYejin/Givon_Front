import { useState } from 'react'
import { ReloadOutlined } from '@ant-design/icons'
import { Button, Card, Table, Tag, Typography } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { useUsers } from '@/hooks/useUsers'
import type { User } from '@/types/user'

const roleLabels: Record<string, string> = {
  ADMIN: '관리자',
  DONOR: '기부자',
  ORGANIZATION: '기관',
}

const columns: ColumnsType<User> = [
  { title: '이름', dataIndex: 'name', key: 'name', className: 'break-words' },
  { title: '이메일', dataIndex: 'email', key: 'email', className: '[overflow-wrap:anywhere]' },
  {
    title: '역할',
    dataIndex: 'role',
    key: 'role',
    render: (role: string) => <Tag color="blue">{roleLabels[role.toUpperCase()] ?? role}</Tag>,
  },
]

export const UserListPanel = () => {
  const { data, isFetching, isPending, isError, refetch } = useUsers()
  const [isReloading, setIsReloading] = useState(false)
  const showLoading = isPending || isReloading || (isError && isFetching)
  const showError = isError && !showLoading
  const users = data ?? []

  const reloadList = async () => {
    setIsReloading(true)
    try {
      await refetch()
    } finally {
      setIsReloading(false)
    }
  }

  return (
    <Card className="min-w-0 flex-1 border-[var(--givon-line)] bg-white" styles={{ body: { padding: 0 } }}>
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Typography.Title level={3} className="!mb-0 !text-lg !text-slate-900">
          사용자 목록
        </Typography.Title>
        <div className="flex flex-wrap items-center gap-3">
          {!showLoading && !showError && (
            <Typography.Text type="secondary">총 {users.length}명</Typography.Text>
          )}
          {!showError && (
            <Button icon={<ReloadOutlined />} disabled={isFetching} onClick={() => void reloadList()}>
              새로고침
            </Button>
          )}
        </div>
      </div>

      {showLoading ? (
        <p role="status" className="m-0 border-t border-[var(--givon-line)] px-4 py-5 text-[var(--givon-muted)]">
          사용자 목록을 불러오는 중입니다.
        </p>
      ) : showError ? (
        <div className="border-t border-[var(--givon-line)] px-4 py-5">
          <p role="alert" className="mb-2 text-slate-700">
            사용자 목록을 불러오지 못했습니다.
          </p>
          <Button onClick={() => void reloadList()}>다시 시도</Button>
        </div>
      ) : users.length === 0 ? (
        <p role="status" className="m-0 border-t border-[var(--givon-line)] px-4 py-5 text-[var(--givon-muted)]">
          등록된 사용자가 없습니다.
        </p>
      ) : (
        <Table<User>
          rowKey="id"
          columns={columns}
          dataSource={users}
          pagination={false}
          size="small"
          tableLayout="fixed"
          className="border-t border-[var(--givon-line)]"
        />
      )}
    </Card>
  )
}
