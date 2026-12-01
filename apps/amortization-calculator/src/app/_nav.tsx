import {
  BankIcon,
  BookIcon,
  BuildingIcon,
  CalculatorIcon,
  GridIcon,
  KeyIcon,
  RefreshIcon,
  TagIcon,
  TrendingUpIcon,
  type NavItem,
} from 'shared-ui';

/**
 * The app's feature pages, in menu order. Adding a feature means adding its
 * route and one entry here; the menu itself needs no changes (spec 003 FR-013).
 */
export const NAV_ITEMS: NavItem[] = [
  {
    id: 'amortization',
    labelKey: 'nav.amortization',
    href: '/amortization',
    icon: <CalculatorIcon />,
  },
  {
    id: 'deal-analyzer',
    labelKey: 'nav.deal-analyzer',
    href: '/deal-analyzer',
    icon: <BuildingIcon />,
  },
  {
    id: 'financing',
    labelKey: 'nav.financing',
    href: '/financing',
    icon: <BankIcon />,
  },
  {
    id: 'wealth',
    labelKey: 'nav.wealth',
    href: '/wealth',
    icon: <TrendingUpIcon />,
  },
  {
    id: 'pro-forma',
    labelKey: 'nav.pro-forma',
    href: '/pro-forma',
    icon: <KeyIcon />,
  },
  {
    id: 'sale',
    labelKey: 'nav.sale',
    href: '/sale',
    icon: <TagIcon />,
  },
  {
    id: 'sensitivity',
    labelKey: 'nav.sensitivity',
    href: '/sensitivity',
    icon: <GridIcon />,
  },
  {
    id: 'refinance',
    labelKey: 'nav.refinance',
    href: '/refinance',
    icon: <RefreshIcon />,
  },
  {
    id: 'glossary',
    labelKey: 'nav.glossary',
    href: '/glossary',
    icon: <BookIcon />,
  },
];
