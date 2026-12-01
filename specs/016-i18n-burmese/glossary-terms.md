# Burmese term choices for native-speaker review (T028, T047)

The Burmese text was drafted with the implementation and has **not** been reviewed by a native
speaker. Where Burmese has no established financial term, the English abbreviation is kept in
Latin script (shown in the interface and searchable). Please review the list below first, because
these terms recur everywhere; then the glossary definitions in
`libs/deal-analyzer/ui/src/lib/glossary-my-*.ts` and the interface strings in
`libs/shared/i18n/src/lib/messages/my/*.ts`.

| English | Burmese used | Note |
| --- | --- | --- |
| Amortization schedule | ချေးငွေ ပေးဆပ်မှု ဇယား | descriptive; no standard term |
| Principal & interest (P&I) | အရင်းနှင့် အတိုး (P&I) | abbreviation kept |
| Loan-to-value (LTV) | ချေးငွေနှင့် တန်ဖိုး အချိုး (LTV) | |
| Down payment | စတင်ပေးသွင်းငွေ | alternatives: ကြိုတင်ငွေ |
| PMI | ပုဂ္ဂလိက အိမ်ချေးငွေ အာမခံ (PMI) | |
| Net operating income (NOI) | အသားတင် လုပ်ငန်းဝင်ငွေ (NOI) | |
| Cap rate | Cap နှုန်း | abbreviation kept |
| Cash flow | ငွေသားစီးဆင်းမှု | |
| Cash-on-cash | Cash-on-cash | kept in English |
| DSCR | ချေးငွေ ပေးဆပ်နိုင်စွမ်း အချိုး (DSCR) | |
| IRR | ပြန်ဆပ်မှု၏ အတွင်းနှုန်း (IRR) | |
| Equity | ပိုင်ဆိုင်မှု (equity) | |
| Net worth | ပိုင်ဆိုင်မှု စုစုပေါင်း | |
| Appreciation | တန်ဖိုး တက်လာမှု | |
| Depreciation | တန်ဖိုးလျော့ကျမှု | |
| Vacancy | နေရာလွတ် | |
| Rent roll | ငှားရမ်းဇယား | |
| RUBS | အချိုးကျ အသုံးအဆောင်ဘီလ် စနစ် (RUBS) | |
| House hacking | အိမ်ဖြင့် ကုန်ကျစရိတ်ကာမှု | descriptive |
| Refinance / BRRRR | ချေးငွေ ပြန်လည်ဖွဲ့စည်းခြင်း / BRRRR | |
| Sensitivity | အာရုံခံနိုင်စွမ်း ခွဲခြမ်းစိတ်ဖြာမှု | |
| Break-even | အရှုံးအမြတ်မရှိမှု | |

Numbers stay in Latin digits (0-9) in both languages (spec assumption, FR-012); a test fails if a
Burmese numeral appears in the catalogue.
