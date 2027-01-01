export const metadata = {
  title: 'Privacy Policy | FindOneCampus',
  description:
    'Learn how FindOneCampus collects, uses, stores, and protects your personal information across our directory, shop, digital learning services, and digital services.',
};

export default function PrivacyPolicy() {
  const lastUpdated = '31 December 2026';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-10 pt-16 sm:pt-28 pb-24">
      <div className="inline-flex items-center gap-2.5 text-xs tracking-[0.25em] uppercase text-primary font-medium mb-6">
        <span className="w-6 h-px bg-primary" />
        Legal
      </div>

      <h1
        className="serif mb-10"
        style={{
          fontSize: 'clamp(40px, 7vw, 80px)',
          lineHeight: 0.95,
          letterSpacing: '-0.02em',
        }}
      >
        Privacy <span className="serif-italic gradient-text">Policy</span>
      </h1>

      <div className="space-y-8 text-ink/75 leading-relaxed text-sm sm:text-base">
        <section><h2 className="serif text-2xl text-ink mb-3">Voluntary disability inclusion and discovery features</h2><p className="mb-3">If a provider voluntarily requests disability inclusion, we retain a private request linked to their existing provider profile and review it in our administrator dashboard. An approved public badge is displayed only with separate consent. We do not request medical records. Contact our team to withdraw the request and remove the badge.</p><p className="mb-3">Saved items and recently viewed profiles and publications are stored in the visitor’s browser and can be removed from Saved items. Submitted search queries are classified into broad topics before sending a category count; the search insights feature does not send the original query or store personal identifiers. Provider reports use our existing contact inbox and are not published.</p></section>
        <p className="text-sm text-muted">Last updated: {lastUpdated}</p>
        <nav aria-label="On this page" className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6">
          <h2 className="font-semibold text-ink mb-3">On this page</h2>
          <div className="grid sm:grid-cols-2 gap-2 text-sm">
            <a href="#section-1" className="hover:text-primary hover:underline">1. Introduction &amp; Scope</a>
            <a href="#section-2" className="hover:text-primary hover:underline">2. Information We Collect</a>
            <a href="#section-3" className="hover:text-primary hover:underline">3. How We Use Your Information</a>
            <a href="#section-4" className="hover:text-primary hover:underline">4. Data Sharing &amp; Trusted Third Parties</a>
            <a href="#section-5" className="hover:text-primary hover:underline">5. Public Profile Visibility</a>
            <a href="#section-6" className="hover:text-primary hover:underline">6. Local Storage, Cookies &amp; Session Persistence</a>
            <a href="#section-7" className="hover:text-primary hover:underline">7. Data Security &amp; Retention</a>
            <a href="#section-8" className="hover:text-primary hover:underline">8. Age Eligibility</a>
            <a href="#section-9" className="hover:text-primary hover:underline">9. Your Privacy Rights &amp; Contact</a>
            <a href="#section-10" className="hover:text-primary hover:underline">10. Policy Updates</a>
          </div>
        </nav>


        <section id="section-1" className="scroll-mt-24">
          <h2 className="serif text-xl sm:text-2xl text-ink mb-3">1. Introduction &amp; Scope</h2>
          <p className="mb-3">
            Welcome to <strong className="text-ink font-medium">FindOneCampus</strong> (&quot;we,&quot; &quot;us,&quot; or
            &quot;our&quot;). We are committed to safeguarding the privacy and personal data of every student,
            client, service provider, reader, and shopper who interacts with our digital ecosystem.
          </p>
          <p>
            This Privacy Policy governs how we collect, process, store, share, and protect your personal
            information when you browse our directory, book services, purchase digital books or courses, shop
            through affiliate referrals, or use the Campus Toolkit and MX2ViralWorld. This policy explains our data practices. Where consent is required, it is requested separately.
          </p>
        </section>

        <section id="section-2" className="scroll-mt-24">
          <h2 className="serif text-xl sm:text-2xl text-ink mb-3">2. Information We Collect</h2>
          <p className="mb-3">
            We collect information strictly necessary to deliver a seamless, secure, and personalized platform
            experience. The exact data collected depends on how you engage with our services:
          </p>
          <ul className="list-disc list-inside space-y-2.5 ml-2">
            <li>
              <strong className="text-ink font-medium">Service Providers:</strong> When you create a provider
              profile, we collect your full name, email address, profession, service category, biography,
              listed skills, active WhatsApp phone number, campus or city location, profile imagery, and
              external social or portfolio links (LinkedIn, X/Twitter, Instagram, TikTok, or personal websites).
            </li>
            <li>
              <strong className="text-ink font-medium">Students, Readers &amp; Learners:</strong> When you purchase books or courses through guest checkout, we collect the name and email address supplied with your order, order details and payment reference. A private order link may be used to retrieve your purchase.
            </li>
            <li>
              <strong className="text-ink font-medium">Affiliate Shopping &amp; Existing Orders:</strong> When the affiliate catalogue is activated, your search terms, destination country and sorting selections may be sent to AliExpress to retrieve product results. The shopping list is stored in your browser. AliExpress handles your account, shipping and payment details when you purchase there. Historical orders paid to FindOneCampus may still contain delivery and contact details.
            </li>
            <li>
              <strong className="text-ink font-medium">Campus Toolkit:</strong> Your document fields and permitted images are processed to generate previews and files. Optional text draft saving uses browser storage. The paid PDF service may receive your document contents and images temporarily to render the selected file. The Toolkit is designed not to create a permanent document library in our database. Payment references and email addresses may be processed for checkout and recovery.
            </li>
            <li>
              <strong className="text-ink font-medium">MX2ViralWorld (SMM Panel) Users:</strong> When you place
              social media growth orders, we collect your account identifier, target social media usernames or
              public post URLs required to fulfill the order, and transaction logs. We never ask for or store
              your social media account passwords.
            </li>
            <li>
              <strong className="text-ink font-medium">Payment &amp; Billing Data:</strong> All financial
              transactions—including book/course purchases, Toolkit downloads, historical direct shop checkouts, Pro memberships, verification fees,
              and SMM wallet deposits—are processed through the applicable payment gateways (
              <strong className="text-ink font-medium">Paystack</strong> and{' '}
              <strong className="text-ink font-medium">Flutterwave</strong>). We receive transaction reference
              codes and payment status confirmations. Checkout card credentials are entered through the payment provider, not collected as part of our ordinary order forms.
            </li>
            <li>
              <strong className="text-ink font-medium">Support &amp; Contact Inquiries:</strong> When you reach
              out via contact forms or email, we collect your name, email address, and the contents of your
              correspondence.
            </li>
            <li>
              <strong className="text-ink font-medium">Technical &amp; Usage Logs:</strong> We automatically
              collect basic diagnostic information such as browser type, device type, IP address, and page
              interaction timestamps to maintain platform security, prevent fraud, and optimize load performance.
            </li>
          </ul>
        </section>

        <section id="section-3" className="scroll-mt-24">
          <h2 className="serif text-xl sm:text-2xl text-ink mb-3">3. How We Use Your Information</h2>
          <p className="mb-3">We process information to provide requested services, manage transactions, meet legal obligations and protect the platform. Depending on the purpose, our processing may rely on performance of a contract or requested steps, a legal obligation, legitimate interests or consent where applicable:</p>
          <ul className="list-disc list-inside space-y-2.5 ml-2">
            <li>
              <strong className="text-ink font-medium">Directory Visibility &amp; Lead Generation:</strong> To
              publish and index provider profiles on the FindOneCampus directory so prospective clients can
              discover and connect with you directly via WhatsApp or listed social channels.
            </li>
            <li>
              <strong className="text-ink font-medium">Order &amp; Digital Fulfillment:</strong> To fulfil guest book and course orders, render requested Toolkit documents, execute MX2ViralWorld orders, and support historical physical orders.
            </li>
            <li>
              <strong className="text-ink font-medium">Account &amp; Subscription Management:</strong> To
              verify provider credentials, manage Pro Membership tiers, and authenticate user sessions.
            </li>
            <li>
              <strong className="text-ink font-medium">Customer Support &amp; Safety:</strong> To investigate
              disputes, respond to support tickets, prevent unauthorized scraping or abuse, and enforce our
              Terms &amp; Conditions.
            </li>
            <li>
              <strong className="text-ink font-medium">Service Updates:</strong> To send essential transactional
              notifications such as payment receipts, shipping tracking numbers, and critical platform updates.
            </li>
          </ul>
        </section>

        <section id="section-4" className="scroll-mt-24">
          <h2 className="serif text-xl sm:text-2xl text-ink mb-3">4. Data Sharing &amp; Trusted Third Parties</h2>
          <p className="mb-3">
            We share information as necessary with infrastructure providers and partners to operate the platform. Some providers may process information outside Nigeria; applicable transfer safeguards should be used:
          </p>
          <ul className="list-disc list-inside space-y-2.5 ml-2">
            <li>
              <strong className="text-ink font-medium">Supabase:</strong> Provides the cloud database and related platform infrastructure.
            </li>
            <li>
              <strong className="text-ink font-medium">Paystack &amp; Flutterwave:</strong> Process encrypted
              payments, verify transactions, and handle payouts or refunds.
            </li>
            <li>
              <strong className="text-ink font-medium">Cloudinary:</strong> Hosts, optimizes, and delivers
              provider avatars, book covers, and digital resource assets.
            </li>
            <li>
              <strong className="text-ink font-medium">AliExpress and WhatsApp:</strong> When you follow an affiliate link or open a community channel, the external service processes your interaction under its own privacy policy. Affiliate links can include tracking identifiers.
            </li>
            <li>
              <strong className="text-ink font-medium">Hosting:</strong> Hosting and infrastructure services may process requests and technical logs, including transient document-rendering requests.
            </li>
            <li>
              <strong className="text-ink font-medium">Logistics &amp; Fulfillment Partners:</strong> Receive
              only your name, phone number, and shipping address when required to fulfil historical direct shop orders.
            </li>
            <li>
              <strong className="text-ink font-medium">Upstream API Providers (MX2ViralWorld):</strong> Receive
              only the public target link/username and service quantity required to execute social media orders.
            </li>
            <li>
              <strong className="text-ink font-medium">Legal &amp; Regulatory Compliance:</strong> We may
              disclose information if required to do so by applicable Nigerian law, valid court order, or law
              enforcement request to protect the rights, property, or safety of FindOneCampus and its users.
            </li>
          </ul>
        </section>

        <section id="section-5" className="scroll-mt-24">
          <h2 className="serif text-xl sm:text-2xl text-ink mb-3">5. Public Profile Visibility</h2>
          <p>
            If you register as a Service Provider, please note that the details you submit for your public
            listing—including your name, profession, bio, location, WhatsApp link, and social handles—are
            intentionally made publicly accessible on our platform so clients can contact you. Do not include
            sensitive personal information (such as your home address or government ID numbers) inside your
            public biography.
          </p>
        </section>

        <section id="section-6" className="scroll-mt-24">
          <h2 className="serif text-xl sm:text-2xl text-ink mb-3">6. Local Storage, Cookies &amp; Session Persistence</h2>
          <p className="mb-3">We use browser storage and session mechanisms for provider access, guest carts, private order recovery, saved shopping lists, theme preferences and optional Toolkit text drafts. You can clear saved data through the browser or the relevant tool. Some data is tied to one browser or device and cannot be recovered after it is cleared.</p>
          <p>On shared devices, sign out, clear saved drafts where appropriate and keep private order links secure. Third-party services may use their own cookies and tracking mechanisms when you visit them.</p>
        </section>

        <section id="section-7" className="scroll-mt-24">
          <h2 className="serif text-xl sm:text-2xl text-ink mb-3">7. Data Security &amp; Retention</h2>
          <p className="mb-3">
            We use technical and organisational safeguards intended to protect information against unauthorised access, alteration or loss. However, no internet transmission or electronic storage
            system is 100% infallible.
          </p>
          <p>
            We retain your personal data for as long as your account remains active or as needed to provide you
            with access to purchased digital materials, fulfil ongoing orders, resolve disputes, and satisfy
            legal or accounting obligations.
          </p>
        </section>

        <section id="section-8" className="scroll-mt-24">
          <h2 className="serif text-xl sm:text-2xl text-ink mb-3">8. Age Eligibility</h2>
          <p>
            FindOneCampus is designed for university students, professionals, and general adult consumers. We do
            not knowingly collect personal information from individuals under the age of 16. If you believe a
            minor has provided us with personal data without parental consent, please contact us immediately so
            we can remove the records.
          </p>
        </section>

        <section id="section-9" className="scroll-mt-24">
          <h2 className="serif text-xl sm:text-2xl text-ink mb-3">9. Your Privacy Rights &amp; Contact</h2>
          <p className="mb-3">
            In accordance with applicable data protection standards (including the Nigeria Data Protection Act 2023), you have the right to request access to the personal data we hold about you, correct
            inaccurate details, withdraw consent where processing relies on it, request deletion or restriction, object to certain processing, and exercise other rights available under applicable law. Some requests are subject to lawful exceptions. You may also lodge a complaint with the Nigeria Data Protection Commission.
          </p>
          <p>
            Providers can edit or update their profile fields directly inside the Provider Dashboard at any time.
            For formal data access, correction, or account deletion requests, please email our support team at{' '}
            <a href="mailto:info5onecampus@gmail.com" className="text-primary font-medium hover:underline">
              info5onecampus@gmail.com
            </a>
            . We will respond to verified requests within applicable timeframes.
          </p>
        </section>

        <section id="section-10" className="scroll-mt-24">
          <h2 className="serif text-xl sm:text-2xl text-ink mb-3">10. Policy Updates</h2>
          <p>
            We may revise this Privacy Policy periodically as we introduce new platform features or respond to
            regulatory changes. When updates occur, we will revise the &quot;Last updated&quot; date at the top
            of this page. We will communicate material changes as appropriate.
          </p>
        </section>
      </div>
    </div>
  );
}