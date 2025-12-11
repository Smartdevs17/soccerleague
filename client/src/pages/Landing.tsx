import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAccount } from '@/hooks/useMockData';
import { useTeamLogos } from '@/hooks/useTeamLogos';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  ArrowRight,
  Shield,
  Zap,
  Trophy,
  Users,
  Globe,
  Wallet,
  TrendingUp,
  Star,
  Play,
  BarChart3,
  Target,
  MapPin,
  Clock3,
  Sparkles,
} from 'lucide-react';

const heroImage =
  'https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=1600&q=80';
const pitchImage =
  'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=1600&q=80';

const Landing = () => {
  const navigate = useNavigate();
  const { isConnected } = useAccount();
  const { getTeamLogo } = useTeamLogos();

  const arsenalLogo = getTeamLogo('42', 'Arsenal');
  const chelseaLogo = getTeamLogo('49', 'Chelsea');

  const features = [
    {
      icon: <Shield className="w-6 h-6" />,
      title: 'Smart-contract security',
      description:
        'Escrowed stakes on-chain with provable transparency and tamper-proof outcomes.',
    },
    {
      icon: <Zap className="w-6 h-6" />,
      title: 'Instant payouts',
      description:
        'Rewards are triggered the moment results are in. No waiting, no support tickets.',
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: 'Head-to-head drama',
      description:
        'Challenge friends or the community with real odds, live updates, and bragging rights.',
    },
    {
      icon: <Globe className="w-6 h-6" />,
      title: 'Play from anywhere',
      description:
        'Access the league globally with just a wallet. No KYC, no borders—just football.',
    },
    {
      icon: <Wallet className="w-6 h-6" />,
      title: 'Wallet-first UX',
      description:
        'Connect via MetaMask, WalletConnect, or Rainbow. Your keys, your funds.',
    },
    {
      icon: <Sparkles className="w-6 h-6" />,
      title: 'Beautiful experience',
      description:
        'Purpose-built UI, live match cards, and rich data to keep you locked in the action.',
    },
  ];

  const stats = [
    { label: 'Active users', value: '2,847' },
    { label: 'Matches played', value: '12,394' },
    { label: 'Total volume', value: '1,247 CELO' },
    { label: 'Avg win rate', value: '68%' },
  ];

  const steps = [
    {
      icon: <Wallet className="w-7 h-7 text-primary" />,
      title: 'Connect wallet',
      description: 'Link MetaMask, Rainbow, or WalletConnect to join the action.',
    },
    {
      icon: <Target className="w-7 h-7 text-primary" />,
      title: 'Pick a match',
      description: 'Scan live fixtures and choose your prediction with real odds.',
    },
    {
      icon: <Trophy className="w-7 h-7 text-primary" />,
      title: 'Win instantly',
      description: 'When the whistle blows, payouts hit your wallet automatically.',
    },
  ];

  const testimonials = [
    {
      name: 'Alex Chen',
      role: 'Football enthusiast',
      content:
        'SoccerLeague feels like match day in my wallet—fast, fair, and thrilling.',
      rating: 5,
    },
    {
      name: 'Sarah Martinez',
      role: 'Web3 investor',
      content:
        'The blend of live odds and on-chain settlement is exactly what sports betting needed.',
      rating: 5,
    },
    {
      name: 'Mike Johnson',
      role: 'Crypto trader',
      content:
        'Instant payouts and transparent odds make this the only way I bet on football now.',
      rating: 5,
    },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/65">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/30">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <div className="text-lg font-semibold">SoccerLeague</div>
              <div className="text-xs text-muted-foreground">Web3 fantasy football</div>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2 text-sm">
            <Button variant="ghost" size="sm" onClick={() => navigate('/leaderboard')}>
              Leaderboard
            </Button>
            <Button variant="ghost" size="sm" onClick={() => navigate('/app')}>
              Dashboard
            </Button>
            <Button variant="outline" size="sm" onClick={() => navigate('/create')}>
              Create match
            </Button>
            <Button
              size="sm"
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              onClick={() => navigate('/app')}
            >
              {isConnected ? 'Enter app' : 'Connect & play'}
            </Button>
          </div>

          <Button
            className="md:hidden bg-primary text-primary-foreground hover:bg-primary/90"
            size="sm"
            onClick={() => navigate('/app')}
          >
            {isConnected ? 'Enter app' : 'Play'}
          </Button>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${heroImage})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/70 via-background/70 to-background" />
        <div className="container relative mx-auto px-4 pt-16 pb-24 lg:pb-28">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <Badge variant="secondary" className="w-fit">
                Live on Celo · Gas-light betting
              </Badge>
              <div className="space-y-4">
                <h1 className="text-4xl lg:text-6xl font-bold leading-tight tracking-tight">
                  Bet like it&apos;s match day.
                  <span className="text-primary"> Own every moment.</span>
                </h1>
                <p className="text-lg lg:text-xl text-muted-foreground max-w-2xl">
                  A human-first experience for Web3 football fans. Predict fixtures, challenge
                  rivals, and get paid the instant the final whistle blows.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                  size="lg"
                  onClick={() => navigate('/app')}
                  className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/25"
                >
                  <Play className="w-5 h-5 mr-2" />
                  Start betting now
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => navigate('/leaderboard')}
                  className="border-border"
                >
                  <BarChart3 className="w-5 h-5 mr-2" />
                  View leaderboard
                </Button>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl border border-border/60 bg-background/80 p-4 backdrop-blur"
                  >
                    <div className="text-2xl font-bold">{stat.value}</div>
                    <div className="text-sm text-muted-foreground">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="absolute -left-8 -top-8 w-32 h-32 bg-primary/20 rounded-full blur-3xl" />
              <div className="absolute -right-10 -bottom-16 w-40 h-40 bg-accent/25 rounded-full blur-3xl" />
              <div className="relative rounded-3xl border border-border bg-card/90 backdrop-blur shadow-2xl overflow-hidden">
                <div className="h-48 bg-cover bg-center" style={{ backgroundImage: `url(${pitchImage})` }} />
                <div className="p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs uppercase tracking-wide text-muted-foreground">Featured live</p>
                      <h3 className="text-xl font-semibold">Arsenal vs Chelsea</h3>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="relative flex h-2.5 w-2.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-500 opacity-75" />
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500" />
                      </span>
                      <Badge
                        variant="destructive"
                        className="bg-rose-500/90 text-white border-rose-500"
                      >
                        Live now
                      </Badge>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center overflow-hidden">
                        <img
                          src={arsenalLogo}
                          alt="Arsenal"
                          className="w-10 h-10 object-contain"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                            if (!target.parentElement?.querySelector('.fallback')) {
                              const fallback = document.createElement('div');
                              fallback.className =
                                'fallback w-10 h-10 flex items-center justify-center text-sm font-bold text-primary';
                              fallback.textContent = 'ARS';
                              target.parentElement?.appendChild(fallback);
                            }
                          }}
                        />
                      </div>
                      <div>
                        <div className="font-semibold">Arsenal</div>
                        <div className="text-xs text-muted-foreground flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          Emirates Stadium
                        </div>
                      </div>
                    </div>

                    <div className="text-center">
                      <div className="text-4xl font-bold">2</div>
                      <div className="text-xs text-muted-foreground">vs</div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className="font-semibold">Chelsea</div>
                        <div className="text-xs text-muted-foreground flex items-center gap-1 justify-end">
                          <MapPin className="w-3 h-3" />
                          Stamford Bridge
                        </div>
                      </div>
                      <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center overflow-hidden">
                        <img
                          src={chelseaLogo}
                          alt="Chelsea"
                          className="w-10 h-10 object-contain"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                            if (!target.parentElement?.querySelector('.fallback')) {
                              const fallback = document.createElement('div');
                              fallback.className =
                                'fallback w-10 h-10 flex items-center justify-center text-sm font-bold text-primary';
                              fallback.textContent = 'CHE';
                              target.parentElement?.appendChild(fallback);
                            }
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { label: 'Home win', odd: '2.1x' },
                      { label: 'Draw', odd: '3.2x' },
                      { label: 'Away win', odd: '2.8x' },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className="rounded-xl border border-border/60 bg-background/80 p-3 text-center"
                      >
                        <div className="text-xs uppercase tracking-wide text-muted-foreground">
                          {item.label}
                        </div>
                        <div className="text-lg font-semibold">{item.odd}</div>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Clock3 className="w-4 h-4" />
                      <span>78&apos; · Second half</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <ArrowRight className="w-4 h-4" />
                      <span>Lineups, xG, and live stats</span>
                    </div>
                  </div>

                  <Button
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                    onClick={() => navigate('/app')}
                  >
                    {isConnected ? 'Place your bet' : 'Connect wallet to bet'}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why choose us */}
      <section className="py-20 bg-muted/40">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-3 mb-14">
            <Badge variant="secondary" className="mx-auto w-fit">
              Built for real fans
            </Badge>
            <h2 className="text-3xl lg:text-4xl font-bold">Football first. Web3 native.</h2>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
              Everything you need to feel like you&apos;re inside the stadium—secure, instant, and
              truly yours.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature) => (
              <Card key={feature.title} className="border-border/70 hover:-translate-y-1 transition-all">
                <CardHeader>
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center text-primary mb-4">
                    {feature.icon}
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-3 mb-14">
            <Badge variant="secondary" className="mx-auto w-fit">
              3 steps to play
            </Badge>
            <h2 className="text-3xl lg:text-4xl font-bold">From kickoff to payout in minutes.</h2>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
              No signups or forms. Connect, pick your match, and enjoy instant settlement.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {steps.map((step, idx) => (
              <Card
                key={step.title}
                className="relative overflow-hidden border-border/70 bg-card/80 backdrop-blur"
              >
                <div className="absolute right-4 top-4 text-5xl font-black text-primary/10">
                  {idx + 1}
                </div>
                <CardHeader className="space-y-3">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    {step.icon}
                  </div>
                  <CardTitle>{step.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">{step.description}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-muted/40">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-3 mb-14">
            <Badge variant="secondary" className="mx-auto w-fit">
              Loved by the crowd
            </Badge>
            <h2 className="text-3xl lg:text-4xl font-bold">Fans are already cheering.</h2>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
              Hear from football diehards and crypto natives who bet with SoccerLeague every week.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((testimonial) => (
              <Card key={testimonial.name} className="border-border/70 bg-card/80 backdrop-blur">
                <CardContent className="pt-6 space-y-4">
                  <div className="flex items-center space-x-1">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <p className="text-muted-foreground">"{testimonial.content}"</p>
                  <div>
                    <div className="font-semibold">{testimonial.name}</div>
                    <div className="text-sm text-muted-foreground">{testimonial.role}</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="relative overflow-hidden rounded-[32px] border border-border bg-gradient-to-br from-[#0b1224] via-[#0d1a35] to-[#0f2447] text-white shadow-2xl">
            <div
              className="absolute inset-0 opacity-70 bg-[radial-gradient(circle_at_20%_20%,rgba(96,165,250,0.25),transparent_45%),radial-gradient(circle_at_80%_0%,rgba(52,211,153,0.25),transparent_40%),radial-gradient(circle_at_50%_100%,rgba(250,204,21,0.12),transparent_50%)]"
              aria-hidden
            />
            <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=1600&q=80')] opacity-10 bg-cover bg-center" />
            <div className="relative grid lg:grid-cols-[1.1fr_0.9fr] gap-10 items-center p-12 lg:p-14">
              <div className="space-y-5">
                <Badge className="bg-white/10 text-white border-white/20 shadow-lg shadow-primary/30">
                  Matchday ready
                </Badge>
                <h2 className="text-3xl lg:text-4xl font-bold leading-tight">
                  Enter the pitch and feel the rush of live betting.
                </h2>
                <p className="text-lg text-white/85 max-w-2xl">
                  Stadium energy, on-chain speed. Choose the fixture, back your instincts, and watch
                  payouts hit the moment the whistle blows.
                </p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <Button
                    size="lg"
                    onClick={() => navigate('/app')}
                    className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/30"
                  >
                    <Play className="w-5 h-5 mr-2" />
                    Get started now
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    onClick={() => navigate('/leaderboard')}
                    className="border-white/60 text-white hover:bg-white/10"
                  >
                    <TrendingUp className="w-5 h-5 mr-2" />
                    View leaderboard
                  </Button>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-4 max-w-xl">
                  <div className="rounded-2xl border border-white/15 bg-white/10 backdrop-blur p-4">
                    <div className="text-xs uppercase tracking-wide text-white/70">Next up</div>
                    <div className="font-semibold">Liverpool vs Man City</div>
                    <div className="text-xs text-white/70 mt-1">Sun · 18:30 GMT</div>
                  </div>
                  <div className="rounded-2xl border border-white/15 bg-white/10 backdrop-blur p-4">
                    <div className="text-xs uppercase tracking-wide text-white/70">Hot market</div>
                    <div className="font-semibold">Over 2.5 goals</div>
                    <div className="text-xs text-white/70 mt-1">3.1x early odds</div>
                  </div>
                </div>
              </div>

              <div className="relative">
                <div className="absolute -left-10 -top-12 w-40 h-40 bg-primary/30 rounded-full blur-3xl" />
                <div className="absolute -right-12 -bottom-16 w-44 h-44 bg-accent/30 rounded-full blur-3xl" />
                <div className="relative rounded-3xl border border-white/15 bg-white/5 backdrop-blur-xl p-6 shadow-2xl">
                  <div className="flex items-center justify-between mb-5">
                    <div>
                      <p className="text-xs uppercase tracking-wide text-white/70">Live insight</p>
                      <h3 className="text-xl font-semibold">Momentum meter</h3>
                    </div>
                    <Badge variant="secondary" className="bg-white/10 text-white border-white/10">
                      78&apos;
                    </Badge>
                  </div>

                  <div className="space-y-3">
                    {[
                      { label: 'Home pressure', value: '72%', color: 'from-primary/70 to-primary' },
                      { label: 'Away pressure', value: '61%', color: 'from-accent/70 to-accent' },
                      { label: 'Expected goals (xG)', value: '1.9 vs 1.3', color: 'from-white/40 to-white/60' },
                    ].map((item) => (
                      <div key={item.label} className="rounded-xl border border-white/10 bg-white/5 p-4">
                        <div className="flex items-center justify-between text-sm text-white/80">
                          <span>{item.label}</span>
                          <span className="font-semibold text-white">{item.value}</span>
                        </div>
                        <div className="mt-2 h-2 w-full rounded-full bg-white/10 overflow-hidden">
                          <div
                            className={`h-full w-[70%] rounded-full bg-gradient-to-r ${item.color}`}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 flex items-center justify-between text-sm text-white/80">
                    <div className="flex items-center gap-2">
                      <ArrowRight className="w-4 h-4" />
                      <span>Live odds updating every minute</span>
                    </div>
                    <div className="text-xs px-2 py-1 rounded-full bg-white/10 border border-white/15">
                      Auto-settle
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-background/95">
        <div className="container mx-auto px-4 py-12">
          <div className="grid lg:grid-cols-[2fr_1fr_1fr_1fr] gap-8">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/30">
                  <Trophy className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-lg font-semibold">SoccerLeague</div>
                  <div className="text-xs text-muted-foreground">
                    Built for football, powered by Celo.
                  </div>
                </div>
              </div>
              <p className="text-muted-foreground">
                A decentralized fantasy football arena with real-time odds, secure smart contracts,
                and instant payouts.
              </p>
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <MapPin className="w-4 h-4" />
                Remote-first · Global
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-semibold">Product</h3>
              <div className="flex flex-col space-y-2">
                <button
                  onClick={() => navigate('/app')}
                  className="text-muted-foreground hover:text-foreground transition-colors text-left w-fit"
                >
                  Dashboard
                </button>
                <button
                  onClick={() => navigate('/create')}
                  className="text-muted-foreground hover:text-foreground transition-colors text-left w-fit"
                >
                  Create match
                </button>
                <button
                  onClick={() => navigate('/leaderboard')}
                  className="text-muted-foreground hover:text-foreground transition-colors text-left w-fit"
                >
                  Leaderboard
                </button>
                <button
                  onClick={() => navigate('/my-matches')}
                  className="text-muted-foreground hover:text-foreground transition-colors text-left w-fit"
                >
                  My matches
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-semibold">Company</h3>
              <div className="flex flex-col space-y-2">
                <button className="text-muted-foreground hover:text-foreground transition-colors text-left w-fit">
                  Press & updates
                </button>
                <button className="text-muted-foreground hover:text-foreground transition-colors text-left w-fit">
                  Partnerships
                </button>
                <button className="text-muted-foreground hover:text-foreground transition-colors text-left w-fit">
                  Support
                </button>
                <button className="text-muted-foreground hover:text-foreground transition-colors text-left w-fit">
                  Careers
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-semibold">Stay in the loop</h3>
              <p className="text-sm text-muted-foreground">
                Get drops on new markets, promos, and matchday boosts.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="email"
                  placeholder="you@club.com"
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                  Subscribe
                </Button>
              </div>
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <Shield className="w-4 h-4" />
                Zero spam. Unsubscribe anytime.
              </div>
            </div>
          </div>

          <div className="border-t border-border mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between text-sm text-muted-foreground">
            <p>© 2024 SoccerLeague. All rights reserved.</p>
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/terms')}
                className="hover:text-foreground transition-colors"
              >
                Terms
              </button>
              <button
                onClick={() => navigate('/privacy')}
                className="hover:text-foreground transition-colors"
              >
                Privacy
              </button>
              <button
                onClick={() => navigate('/disclaimer')}
                className="hover:text-foreground transition-colors"
              >
                Disclaimer
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
