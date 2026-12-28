import { Button, Form, Input, Typography, message } from 'antd'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { login as loginRequest, isAuthApiError } from '@/api/auth'
import { authValidation } from '@/constants/authValidation'
import { getDefaultDashboardPath, normalizeAuthRole, useAuth } from '@/hooks/useAuth'

export const Login = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()
  const [form] = Form.useForm()

  return (
    <div className="givon-account mx-auto w-full max-w-[34rem] rounded-2xl bg-white px-5 py-7 sm:px-10 sm:py-10">
      <div className="mb-6 space-y-2">
          <Typography.Title level={1} className="!mb-0 !text-3xl !text-[var(--givon-ink)]">
            로그인
          </Typography.Title>
          <p className="text-sm text-[var(--givon-muted)]">이메일과 비밀번호로 로그인합니다.</p>
      </div>
      <Form
          form={form}
          layout="vertical"
          requiredMark={false}
          className="space-y-1"
          onFinish={async (values) => {
            try {
              const session = await loginRequest({
                email: values.email,
                password: values.password,
              })

              login(session)
              message.success('로그인되었습니다.')
              const role = normalizeAuthRole(session.user.role)
              const returnState = location.state?.donationReturn
              if (role === 'DONOR' && returnState &&
                  (returnState.searchBy === 'itemName' || returnState.searchBy === 'organizationName') &&
                  typeof returnState.q === 'string' && returnState.q.length <= 150 &&
                  Number.isInteger(returnState.page) && returnState.page >= 0 && returnState.page <= 2_147_483_647 &&
                  typeof returnState.requestId === 'string' && /^[0-9]{1,19}$/.test(returnState.requestId)) {
                const search = new URLSearchParams({
                  searchBy: returnState.searchBy,
                  q: returnState.q,
                  page: String(returnState.page),
                })
                navigate({ pathname: '/donate', search: search.toString() }, {
                  replace: true,
                  state: { requestId: returnState.requestId },
                })
                return
              }
              navigate(role === 'ADMIN' ? getDefaultDashboardPath(role) : '/home')
            } catch (error) {
              if (isAuthApiError(error) && error.fieldErrors) {
                form.setFields(
                  Object.entries(error.fieldErrors).map(([name, errorMessage]) => ({
                    name,
                    errors: [errorMessage],
                  })),
                )

                message.error('입력값을 확인해 주세요.')
                return
              }

              message.error(error instanceof Error ? error.message : '로그인에 실패했습니다.')
            }
          }}
      >
          <Form.Item
            label="이메일"
            name="email"
            extra={`최대 ${authValidation.login.emailMaxLength}자`}
            rules={[
              { required: true, message: '이메일을 입력해 주세요.' },
              { type: 'email', message: '올바른 이메일 형식으로 입력해 주세요.' },
              {
                max: authValidation.login.emailMaxLength,
                message: `이메일은 최대 ${authValidation.login.emailMaxLength}자까지 입력할 수 있습니다.`,
              },
            ]}
            style={{margin:0}}
          >
            <Input size="large" allowClear placeholder="name@example.com" maxLength={authValidation.login.emailMaxLength} />
          </Form.Item>
          <Form.Item label="비밀번호" name="password" rules={[{ required: true, message: '비밀번호를 입력해 주세요.' }]}>
            <Input.Password size="large" allowClear placeholder="비밀번호" />
          </Form.Item>
          <Button type="primary" size="large" htmlType="submit" block>
            로그인
          </Button>
      </Form>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-5 text-sm">
          <Link to="/register" className="givon-link">
            회원가입
          </Link>
          <Link to="/home" className="givon-link">
            홈으로
          </Link>
      </div>
    </div>
  )
}
