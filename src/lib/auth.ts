declare module "next-auth/jwt" {
  interface JWT {
    user?: any;
    accessToken?: string;
    refreshToken?: string;
    accessTokenExpires?: number;
    error?: string;
  }
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('MISSING_CREDENTIALS')
        }

        try {
          const loginResp = await axios.post(
            `${process.env.NEXT_API_SERVICE_URL}/auth/login`,
            {
              email: credentials.email,
              password: credentials.password,
            },
          )

          const { accessToken, refreshToken } = loginResp.data.data

          const profileResp = await axios.get(
            `${process.env.NEXT_API_SERVICE_URL}/users/profile`,
            {
              headers: {
                Authorization: `Bearer ${accessToken}`,
              },
            },
          )

          const userData = profileResp.data.data

          setTokens(accessToken, refreshToken)

          return {
            ...userData,
            id: userData.id,
            name: userData.name ?? null,
            email: userData.email ?? null,
            phone: userData.phone ?? null,
            image: userData.image ?? null,
            firebaseToken: userData.firebaseToken ?? null,
            accessToken,
            refreshToken,
          }
        } catch (err: any) {
          const code =
            err?.response?.data?.code ||
            err?.response?.data?.message ||
            'LOGIN_FAILED'

          throw new Error(code)
        }
      }

    }),
  ],

  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },

  secret: process.env.NEXTAUTH_SECRET,

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.user = {
          ...user,
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          image: user.image,
          firebaseToken: user.firebaseToken,
        };
        token.accessToken = user.accessToken;
        token.refreshToken = user.refreshToken;
      }

      return token;
    },

    async session({ session, token }) {
      if (token.user) {
        session.user = {
          ...session.user,
          ...token.user,
          id: token.user.id,
        };
      }

      session.accessToken = token.accessToken;
      session.refreshToken = token.refreshToken;

      return session;
    },
    async redirect({ url, baseUrl }) {
      const urlParams = new URLSearchParams(url.split('?')[1])
      const callbackUrlEncoded = urlParams.get('callbackUrl')

      const callbackUrl: string = callbackUrlEncoded ? decodeURIComponent(callbackUrlEncoded) : baseUrl

      if (callbackUrl.startsWith('http://') || callbackUrl.startsWith('https://')) {
        return callbackUrl
      }

      if (callbackUrl.startsWith(baseUrl)) {
        return callbackUrl
      }

      if (callbackUrl.startsWith('/')) {
        return `${baseUrl}${callbackUrl}`
      }

      return baseUrl
    }
  },
};