import { ConfigProvider } from 'antd'
import { AppRouter } from '@/routes'

const theme = {
  token: {
    colorPrimary: '#27704F',
    colorText: '#263630',
    colorTextSecondary: '#4F6158',
    colorBorder: '#75877D',
    borderRadius: 10,
    controlHeightLG: 44,
    fontFamily: '"Noto Sans KR", "Space Grotesk", sans-serif',
  },
  components: {
    Table: {
      headerBg: '#EDF7F0',
      borderColor: '#DCE6DF',
    },
  },
}

export const App = () => (
  <ConfigProvider theme={theme}>
    <AppRouter />
  </ConfigProvider>
)
