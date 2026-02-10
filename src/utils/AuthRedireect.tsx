'use client'

// Next Imports
import { redirect, usePathname } from 'next/navigation'



const AuthRedirect = () => {
  const pathname = usePathname()
  const redirectUrl = `/signin?callbackUrl=${pathname}`
  const login = `/signin`
  const homePage = '/'

  return redirect(pathname === login ? login : pathname === homePage ? login : redirectUrl)
}

export default AuthRedirect
