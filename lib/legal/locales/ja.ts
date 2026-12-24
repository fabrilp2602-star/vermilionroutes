import type { LegalCopy } from '../types';

export const ja: LegalCopy = {
  privacy: {
    metaTitle: '旅行者のための個人データ保護方針 | Vermilion Routes',
    metaDescription: 'Vermilion Routesが、エクアドルとガラパゴスの旅行における個人データの収集・利用・保護について説明します。権利、提供者、保存期間、Cookieも含みます。',
    badge: '法的文書',
    h1: '旅行者の個人データ保護：収集する情報、利用目的、お客様の権利',
    updated: '最終更新日：2026年12月21日',
    intro: '本ポリシーは、お見積もりのご依頼、ご旅行のご予約、当社サイト・WhatsApp・AIアシスタントのご利用、またはアンバサダープログラムへのご参加の際に、当社がどのような個人データを取り扱うかを説明するものです。',
    sections: [
      { id: 'controller', title: '1. 管理者', blocks: [
        { kind: 'p', text: 'Agencia de Viajes Vermilion Cia. Ltda.（RUC 1711992808001、エクアドル観光省登録番号 1793215456001）。所在地：Monteserrín, De los Lirios N45-206 y Julio Arellano, 3階, Quito 170503, エクアドル。スペイン拠点（Coral Tour）：Calle Seco 3, 28007 Madrid。連絡先：info@vermilionroutes.com ・ WhatsApp +593 96 003 9156。' },
      ]},
      { id: 'data', title: '2. 取り扱う個人データ', blocks: [
        { kind: 'ul', items: [
          '見積もりと連絡先：氏名、メールアドレス、電話番号、旅行日程、旅行者数、目的地、ご希望、その他ご入力いただくメッセージ。',
          '予約（予約を確定した場合のみ）：予約者の氏名、メールアドレス、電話番号、旅行者の人数と子どもの年齢、ご入力いただいた備考。サービスの確認に事業者が追加情報を必要とする場合は、直接お問い合わせします。',
          'お支払い：支払い状況、金額、通貨、取引の参照番号、不正検知のシグナル。カード番号、セキュリティコード、有効期限は保存しません。Stripe と PayPal が処理します。',
          'アンバサダーアカウント：氏名、メールアドレス、電話番号、cédula（国民IDカード番号）、住所、受け取り用の口座情報、コミッションの履歴。',
          '会話：AIアシスタントとのメッセージ、WhatsAppでのチームとのやり取り。',
          '技術データ：Cookieおよび類似の技術（Cookieポリシーをご覧ください）、言語と通貨の設定、該当するCookieを承諾した場合の分析データ。',
        ]},
      ]},
      { id: 'purposes', title: '3. 利用目的と法的根拠', blocks: [
        { kind: 'table', head: ['利用目的', '法的根拠'], rows: [
          ['お見積もりへの回答と旅行の手配', '契約締結前の手続きおよび契約の履行'],
          ['AIアシスタントを含むカスタマーサービス', 'お客様のご依頼（契約締結前の手続き）'],
          ['会計、税務、観光登録に関する義務', '法的義務'],
          ['決済、不正防止、セキュリティ', '契約の履行および正当な利益'],
          ['マーケティングメール', 'お客様の同意（いつでも撤回できます）'],
          ['分析・広告用のCookie', 'お客様の同意'],
        ]},
      ]},
      { id: 'recipients', title: '4. データの提供先', blocks: [
        { kind: 'ul', items: [
          '当社に代わってデータを処理する事業者：Google（Firebase、Analytics 4、Tag Manager、Google Ads）、Meta（WhatsApp。そのチャネルでご連絡いただいた場合）、確認メールや通知を送信するSMTPメールサーバー、Stripe、PayPal、チェックアウトでPayoneerを選択した場合のPayoneer。',
          '分析・広告ツール（Google Analytics、Google Ads、Meta Pixel、Microsoft Clarity、Ahrefs Web Analytics）は、分析用または広告用のCookieを承諾した場合にのみ動作します。',
          '当社の設定に応じて、アシスタントのメッセージを処理するAIモデルの提供者：Google（Gemini）、NVIDIA、DeepSeek、Zhipu AI（GLM）。',
          '観光サービスの提供者（ホテル、クルーズ会社、航空会社、ガイド）。サービスの確定に必要なデータのみ。',
          '法令により求められた場合の公的機関。',
        ]},
      ]},
      { id: 'international', title: '5. 国際データ移転', blocks: [
        { kind: 'p', text: '一部の事業者は、エクアドル国外（米国、欧州経済領域、英国、中国など。DeepSeek と Zhipu AI を含む）でデータを処理します。必要な場合は契約上の保護措置を講じ、または個別の同意をお願いします。チャットでパスポート番号や健康に関する情報を送信しないでください。' },
      ]},
      { id: 'retention', title: '6. データの保存期間', blocks: [
        { kind: 'p', text: '予約、税務、会計の記録は、エクアドルの税務・会計法令が定める期間保存します。予約に至らなかったお見積もりは、不要になった時点で削除または匿名化します。マーケティング用のデータは、同意を撤回されるまで保存します。同意の記録は、お客様の選択を証明するために必要な期間保存します。' },
      ]},
      { id: 'rights', title: '7. お客様の権利', blocks: [
        { kind: 'p', text: 'エクアドルの個人データ保護組織法（LOPDP）に基づき、お客様はご自身のデータへのアクセス、訂正、削除、異議申し立て、処理の制限、データの移転を求めることができます。また、いつでも同意を撤回でき、重大な影響を及ぼす自動化された処理のみに基づく決定の対象とならない権利を有します。行使するには、お名前と行使したい権利を明記して info@vermilionroutes.com までご連絡いただくか、第8項の方法をご利用ください。エクアドルの法律が定める期間内に回答します。エクアドルの個人データ保護監督機関（Superintendencia de Protección de Datos Personales）に苦情を申し立てることができ、EUまたは英国にお住まいの場合は各国のデータ保護当局にも申し立てができます。' },
      ]},
      { id: 'deletion', title: '8. アカウントとデータの削除', blocks: [
        { kind: 'p', text: 'アンバサダーアカウントは、残高と保留中の出金がなくなった時点で、プロフィールページから削除できます。その後、ログイン情報と個人データを削除します。コミッションと支払いの会計記録は、アンバサダーの内部コードのもと、個人データを除いて第6項の期間保存します。アカウントのない旅行者は、info@vermilionroutes.com まで削除を依頼できます。' },
      ]},
      { id: 'marketing', title: '9. マーケティングメール', blocks: [
        { kind: 'p', text: 'ガイドは、ご自身で請求された方にのみお送りします。すべてのマーケティングメールには配信停止リンクを記載し、メールソフトが対応している場合はワンクリックで配信停止できるボタンも表示されます。配信停止された方には、マーケティングメールを送信しません。' },
      ]},
      { id: 'minors', title: '10. 未成年者', blocks: [
        { kind: 'p', text: '当社のサービスは成人を対象としています。アカウントの作成や旅行の予約には、18歳以上である必要があります。未成年者の情報を故意に収集することはありません。未成年者が個人データを提供したと思われる場合は、info@vermilionroutes.com までご連絡ください。削除いたします。' },
      ]},
      { id: 'ai', title: '11. AIアシスタント', blocks: [
        { kind: 'p', text: 'チャットおよびWhatsAppのアシスタントの回答は、人工知能システムによって生成されるもので、誤りを含む場合があります。予約、価格、空席状況は、当社スタッフが書面で確認します。' },
      ]},
      { id: 'security', title: '12. セキュリティ', blocks: [
        { kind: 'p', text: '当社は、HTTPS、内部システムへの役割に基づくアクセス制御、認定されたセキュリティ認証を取得した事業者を利用しています。完全に安全なシステムは存在しません。お客様のデータに影響する侵害が発生した場合は、法律に従ってお知らせします。' },
      ]},
      { id: 'cookies', title: '13. Cookie', blocks: [
        { kind: 'p', text: 'Cookieおよび類似の技術については、当社のCookieポリシーで説明しています。フッターの「Cookieを管理」リンクから、いつでも選択を変更できます。' },
      ]},
      { id: 'changes', title: '14. 本ポリシーの変更', blocks: [
        { kind: 'p', text: '変更は日付を付けて本ページに掲載します。重要な変更の場合は、メールまたはウェブサイト上の通知でお知らせします。' },
      ]},
      { id: 'contact', title: '15. お問い合わせ', blocks: [
        { kind: 'p', text: 'info@vermilionroutes.com ・ エクアドル、キト。' },
      ]},
    ],
  },
  terms: {
    metaTitle: 'エクアドル・ガラパゴスの旅行予約規約 | Vermilion Routes',
    metaDescription: 'エクアドルとガラパゴスで提供するツアーと探検の予約条件を示します。価格、支払い、提供者の責任、苦情、知的財産などの条件をご確認ください。',
    badge: '法的文書',
    h1: 'ツアーと探検の予約規約・取消条件・ご利用条件について',
    updated: '最終更新日：2026年12月21日',
    intro: '本規約は、Vermilion Routes がウェブサイト、WhatsApp、およびアドバイザーを通じて提供するツアー、探検、お見積もりに適用されます。',
    sections: [
      { id: 'who', title: '1. 当社について', blocks: [
        { kind: 'p', text: 'vermilionroutes.com は、Agencia de Viajes Vermilion Cia. Ltda.（RUC 1711992808001、エクアドル観光省登録番号 1793215456001、エクアドル・キト）が運営しています。当社は、旅行サービスの主催者および仲介者として行動します。提供者（ホテル、クルーズ会社、航空会社、ガイド）は、それぞれの条件に基づいてサービスを提供します。その条件は、ご確認いただく前にお知らせします。' },
      ]},
      { id: 'acceptance', title: '2. 同意', blocks: [
        { kind: 'p', text: '当社で旅行を予約することにより、本規約、キャンセルおよび返金ポリシー、プライバシーポリシーに同意したものとみなされます。ご予約には18歳以上である必要があります。' },
      ]},
      { id: 'prices', title: '3. 価格と税金', blocks: [
        { kind: 'p', text: '特に記載がない限り、価格は米ドルで表示されます。チェックアウト時の合計金額には、適用される税金と手数料がお支払い前に表示されます。お客様の銀行や決済事業者が独自の手数料を請求する場合があります。当社が適用する料金は、お支払い前に表示します。' },
      ]},
      { id: 'booking', title: '4. 予約と支払い', blocks: [
        { kind: 'p', text: 'お見積もりに記載されたデポジットをお支払いになり、当社から書面による確認を受け取った時点で、予約が確定します。支払いスケジュール（デポジット、残金の期日、出発直前の支払い）は、キャンセルおよび返金ポリシーに詳しく記載されています。同ポリシーは、本規約のほかのいかなる金額よりも優先します。' },
      ]},
      { id: 'cancellations', title: '5. キャンセル、変更、返金', blocks: [
        { kind: 'p', text: 'キャンセル料、返金率、事務手数料、変更のルールは、キャンセルおよび返金ポリシーにのみ定められています。' },
      ]},
      { id: 'force-majeure', title: '6. 不可抗力', blocks: [
        { kind: 'p', text: '悪天候、道路や港の閉鎖、ストライキ、ガラパゴス国立公園の許可の変更、政府による措置など、当社の管理を超える事象について責任を負いません。その場合は、キャンセルおよび返金ポリシーに記載された代替手段とクレジットを提供します。' },
      ]},
      { id: 'documents', title: '7. 旅行書類と健康', blocks: [
        { kind: 'p', text: '有効なパスポート、ビザ、許可証、および渡航先と国籍に応じた健康要件を満たすことは、お客様の責任です。書類の不備による搭乗拒否について、当社は責任を負いません。一部のツアーでは、一定の身体的能力が必要です。出発前に関連する医療上の状態をお知らせください。' },
      ]},
      { id: 'insurance', title: '8. 旅行保険', blocks: [
        { kind: 'p', text: 'キャンセル、医療上の緊急事態、避難をカバーする旅行保険への加入を強くお勧めします。' },
      ]},
      { id: 'liability', title: '9. 当社の責任', blocks: [
        { kind: 'p', text: '当社は、適用法に従い、お客様が当社から購入したサービスの手配について責任を負います。法律が求める範囲を超えて、独立した第三者の作為または不作為について責任を負うことはありません。' },
      ]},
      { id: 'complaints', title: '10. 苦情と紛争', blocks: [
        { kind: 'p', text: '苦情は info@vermilionroutes.com までお送りください。消費者法で定められた期間内に回答します。エクアドルの消費者保護当局に申し立てることもできます。欧州連合から予約される場合は、居住国の消費者の強行規定上の権利が保持されます。' },
      ]},
      { id: 'ip', title: '11. 知的財産', blocks: [
        { kind: 'p', text: 'ウェブサイト上の写真、動画、テキストは、Vermilion Routes に帰属するか、ライセンスに基づき使用されています。書面による許可なく商業目的で複製することはできません。' },
      ]},
      { id: 'ai', title: '12. AIアシスタント', blocks: [
        { kind: 'p', text: 'チャットまたはWhatsAppのアシスタントの回答は、情報提供のみを目的としています。当社チームが書面で発行した見積もりと予約確認書のみが拘束力を持つ文書です。' },
      ]},
      { id: 'ambassadors', title: '13. アンバサダープログラム', blocks: [
        { kind: 'p', text: 'アンバサダーアカウントとコミッションは、アンバサダーのページに掲載されたプログラム条件に従います。' },
      ]},
      { id: 'law', title: '14. 準拠法と管轄裁判所', blocks: [
        { kind: 'p', text: 'エクアドル法が適用され、キトの裁判所が管轄権を有します。ただし、居住国における消費者の強行規定上の権利は妨げられません。' },
      ]},
      { id: 'changes', title: '15. 変更', blocks: [
        { kind: 'p', text: '本規約は更新されることがあります。各予約は、予約確定時に有効であったバージョンに従います。' },
      ]},
    ],
    links: [
      { label: 'キャンセル・返金ポリシー', path: '/cancellation' },
      { label: 'プライバシーポリシー', path: '/privacy-policy' },
    ],
  },
  cookies: {
    metaTitle: 'Cookieポリシーと設定、保存期間の説明 | Vermilion Routes',
    metaDescription: '本サイトで使用するCookieとローカルストレージ、その目的と保存期間、同意の承諾・拒否・変更方法を説明します。いつでも選択を変更できます。',
    badge: '法的文書',
    h1: 'Cookieポリシー：デバイスに保存する情報とその理由について',
    updated: '最終更新日：2026年12月21日',
    intro: 'このページでは、vermilionroutes.comで使用するCookieとローカルストレージを目的別に一覧にしています。必須のもののみ、同意なしで動作します。',
    sections: [
      { id: 'what', title: '1. Cookieとは', blocks: [
        { kind: 'p', text: 'Cookieおよび類似の技術（localStorage、sessionStorage）は、お使いのデバイスに少量のデータを保存します。サイトの動作に必要なものもあれば、お客様が承諾した場合にのみ動作するものもあります。' },
      ]},
      { id: 'necessary', title: '2. 厳密に必要なもの（同意は不要）', blocks: [
        { kind: 'table', head: ['名前', '種類', '目的', '期間'], rows: [
          ['vr_consent', 'Cookie', 'Cookieの選択を記憶します', '180日'],
          ['NEXT_LOCALE', 'Cookie', '言語設定を記憶します', '1年'],
          ['vr_privacy_consent_v1 と vr_privacy_consent_v1_record', 'localStorage', 'お客様の選択と、その記録（日時、取得元、バージョン）を保存します', '削除されるまで'],
          ['__stripe_mid, __stripe_sid', 'Cookie', '安全な決済と不正防止（Stripe）', 'Stripeの定めによる'],
          ['Firebase認証', 'IndexedDB', 'アンバサダーとチームのセッションを維持します', 'ログアウトまで'],
        ]},
      ]},
      { id: 'functional', title: '3. 機能的なもの（機能を使用したときに保存）', blocks: [
        { kind: 'table', head: ['名前', '種類', '目的', '期間'], rows: [
          ['vermilion_selected_tour, vermilion_selected_tier', 'localStorage', '予約時に選択したツアーとオプションを保存します', '削除されるまで'],
          ['preselected_tour_id, selected_hotel_tier, vermilion_guide_modal_dismissed', 'sessionStorage', '訪問中の選択を保存し、閉じたウィンドウを記憶します', 'タブを閉じるまで'],
          ['vermilion_currency', 'localStorage', '通貨設定を記憶します', '削除されるまで'],
          ['googtrans', 'Cookie', '翻訳ツールで選んだ言語を記憶します', 'セッション'],
          ['vr_affiliate_user', 'localStorage', 'このデバイスでアンバサダーのログインを維持します', 'ログアウトまで'],
        ]},
      ]},
      { id: 'marketing', title: '4. アトリビューション、分析、広告（お客様の同意がある場合のみ）', blocks: [
        { kind: 'table', head: ['名前', '種類', '目的', '期間'], rows: [
          ['vermilion_vid', 'Cookieおよびlocalstorage', 'ご紹介してくれたアンバサダーに予約を紐付けます', '30日'],
          ['vr_vid', 'Cookie', '集計分析のための匿名の訪問識別子', '90日'],
          ['_ga, _ga_<ID>, _gid', 'Cookie', 'Google Analytics：訪問を計測します', 'Googleの定めによる'],
          ['_gcl_au, _gcl_aw', 'Cookie', 'Google Ads：広告のコンバージョンを計測します', 'Googleの定めによる'],
          ['_fbp, _fbc', 'Cookie', 'Meta Pixel：広告を計測・最適化します（有効な場合）', 'Metaの定めによる'],
          ['_clck, _clsk, MUID', 'Cookie', 'Microsoft Clarity：利用状況の分析（有効な場合）', 'Microsoftの定めによる'],
        ]},
        { kind: 'p', text: 'Ahrefs Web Analytics は、分析用Cookieを承諾した場合で、かつサイトで有効になっている場合にのみ読み込まれます。' },
      ]},
      { id: 'manage', title: '5. 選択を変更する方法', blocks: [
        { kind: 'ul', items: [
          'Cookieバナー、またはフッターの「Cookieを管理」リンクから、いつでも選択を変更できます。',
          'ブラウザのGlobal Privacy Control信号を尊重し、拒否として扱います。',
          'ブラウザの設定からCookieとストレージを削除することもできます。読み込み済みのスクリプトは、ページを再読み込みするまで動作を続けます。',
        ]},
      ]},
      { id: 'changes', title: '6. 変更', blocks: [
        { kind: 'p', text: 'Cookieを追加または削除した場合は、本ページを更新します。上部の日付が最終更新日を示します。' },
      ]},
    ],
    links: [{ label: 'プライバシーポリシー', path: '/privacy-policy' }],
  },
  unsubscribe: {
    metaTitle: 'マーケティングメールの配信停止手続き | Vermilion Routes',
    metaDescription: 'Vermilion Routesからのマーケティングメールを、ワンクリックで受信停止できます。ご予約に関するメールは引き続きお届けします。',
    titleOk: '配信停止が完了しました',
    bodyOk: 'このアドレスには、Vermilion Routesからのマーケティングメールはお送りしません。ご予約に関するメールは引き続きお届けします。',
    titleInvalid: 'このリンクは無効です',
    bodyInvalid: 'info@vermilionroutes.com までご連絡ください。リストから削除いたします。',
    home: 'トップページに戻る',
  },
  emailFooter: {
    text: 'このメールは、当社の旅行ガイドをご請求いただいたため送信されています。マーケティングメールを停止するには、',
    link: 'こちらから配信停止',
  },
};
