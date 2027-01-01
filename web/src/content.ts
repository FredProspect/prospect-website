export const EMAIL = 'founder@prospectpartnership.co.uk';
export const LINKEDIN = 'https://www.linkedin.com/in/fred-boxer-93025a388/';

export type Step = { name: string; title: string; copy: string };

export const steps: Step[] = [
  { name: 'Build', title: 'Describe it. Prospect drafts the rules.', copy: 'Explain a strategy in plain language. Prospect is being designed to work out the rules itself — when to get in, when to get out, how much to risk — and lay them out for you to read and question.' },
  { name: 'Research', title: 'Question the evidence.', copy: 'Explore historical behaviour with costs, spreads and slippage in view, and data held back for checking. A backtest is evidence to investigate, never a promise of future returns.' },
  { name: 'Understand', title: 'See what a result can really tell you.', copy: 'Enough trades? Which market conditions did it need? Does it survive small changes? Prospect is being built to surface the questions that matter before you trust a number.' },
  { name: 'Monitor', title: 'Notice when behaviour changes.', copy: 'Record what you expect before the market answers. Prospect is being built to flag when live behaviour drifts from your thesis, so you can take a closer look.' },
  { name: 'Manage', title: 'See risk across every strategy.', copy: 'Strategies that look different can share the same exposure. See correlation, concentration and overlap across your whole portfolio in one view.' }
];

export const perks = ['A chance to be selected as a beta tester', 'Refer friends to move up the list', 'Launch news only. No spam, no trading credentials'];

export const previews = {
  home: { label: 'Your idea', image: '/assets/product/your-idea.jpg', width: 1440, height: 860, alt: 'Prospect design preview: the idea “Gold breakout at the London open, only with the trend” written out as market, entry, filter, stop and exit rules, beside an illustrative price chart marking the same rules.', title: 'Plain English in. Exact rules out.', copy: 'Describe an idea in your own words and see it written as rules you can read and question. Design preview: the chart is illustrative, not a real trade or a test result.' },
  builder: { label: 'Find', image: '/assets/product/find.jpg', width: 1440, height: 860, alt: 'Prospect design preview: many versions of a strategy narrowed to 96, then 14, 3 and 1 by four checks: trading costs, unseen years, a luck check and your limits.', title: 'Most versions should fail.', copy: 'Prospect is being designed to test many versions of a strategy and drop those that don’t survive costs, unseen years and a luck check. Design preview with illustrative numbers. Passing these checks does not predict future results.' }
} as const;
export type PreviewKey = keyof typeof previews;

export const faqs: [string, string][] = [
  ['Can I use Prospect today?', 'Prospect is pre-launch. The screens on this page are design previews with illustrative data. Join the waitlist to receive launch and early-access information; registration does not guarantee beta access or a launch date.'],
  ['Will Prospect trade for me?', 'No. Prospect is being developed for strategy research and trading intelligence. This website does not offer autonomous trading, brokerage execution or fund management.'],
  ['Do I need to know how to code?', 'The AI-assisted builder aims to make strategy development accessible through natural language. It is still in development; supported workflows and their limitations will be explained at launch.'],
  ['Does backtesting prove a strategy will work?', 'No. Historical tests depend on data quality, costs and assumptions. Overfitting and changing market conditions can make results misleading. Trading can result in losses.'],
  ['What do I get by joining the waitlist?', 'Emails about Prospect’s launch and early access, and a chance to be selected as one of our first beta testers. We never ask for trading credentials, holdings or financial information, and you can withdraw consent at any time.'],
  ['How do referrals work?', 'After joining you get a personal link. Every person who joins the waitlist through it and confirms their email moves you further up the list. 3 confirmed referrals get you into the January beta. 10 make you a Founding Member: 25% off for life, a Founding Member badge and a private Discord channel with the founder.']
];
