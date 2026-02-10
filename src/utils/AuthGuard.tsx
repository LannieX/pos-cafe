import { getServerSession } from 'next-auth'
import { ReactNode } from 'react'
import AuthRedirect from './AuthRedireect'

export default async function AuthGuard({ children }: {children: ReactNode}) {
  const session = await getServerSession()

  return <>{session ? children : <AuthRedirect />}</>
}
