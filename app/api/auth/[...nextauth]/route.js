import GoogleProvider from "next-auth/providers/google";
import NextAuth from "next-auth";

const authOptions = {
  debug: process.env.NODE_ENV === 'development', // Enable debug mode in development
  
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code"
        }
      }
    })
  ],
  
  callbacks: {
    async signIn({ user, account, profile, email, credentials }) {
      console.log('🔍 NextAuth SignIn Callback:', {
        user: user?.email,
        account: account?.provider,
        profile: profile?.email,
        accountDetails: account
      });
      
      // Always allow sign in for now
      return true;
    },
    
    async redirect({ url, baseUrl }) {
      console.log('🔍 NextAuth Redirect Callback:', { url, baseUrl });
      
      // Allows relative callback URLs
      if (url.startsWith("/")) return `${baseUrl}${url}`;
      
      // Allows callback URLs on the same origin
      if (new URL(url).origin === baseUrl) return url;
      
      return baseUrl;
    },
    
    async jwt({ token, account, user, profile }) {
      console.log('🔍 NextAuth JWT Callback:', {
        hasToken: !!token,
        hasAccount: !!account,
        hasUser: !!user,
        accountProvider: account?.provider
      });
      
      // Persist the OAuth access_token and refresh_token right after signin
      if (account) {
        token.accessToken = account.access_token;
        token.refreshToken = account.refresh_token;
        token.provider = account.provider;
      }
      
      if (user) {
        token.user = {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image
        };
      }
      
      return token;
    },
    
    async session({ session, token }) {
      console.log('🔍 NextAuth Session Callback:', {
        hasSession: !!session,
        hasToken: !!token,
        userEmail: session?.user?.email
      });
      
      // Send properties to the client
      if (token) {
        session.accessToken = token.accessToken;
        session.refreshToken = token.refreshToken;
        session.provider = token.provider;
        session.user = token.user || session.user;
      }
      
      return session;
    }
  },
  
  session: {
    strategy: 'jwt',
    maxAge: 24 * 60 * 60, // 24 hours
  },
  
  pages: {
    signIn: '/auth/login',
    error: '/auth/error',
  },
  
  events: {
    async signIn(message) {
      console.log('✅ NextAuth SignIn Event:', message.user?.email);
    },
    async signOut(message) {
      console.log('👋 NextAuth SignOut Event:', message.token?.user?.email);
    },
    async createUser(message) {
      console.log('👤 NextAuth CreateUser Event:', message.user?.email);
    },
    async session(message) {
      console.log('🔄 NextAuth Session Event:', message.session?.user?.email);
    }
  },
  
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };