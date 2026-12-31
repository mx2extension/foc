export const metadata = {
  title: 'Terms & Conditions | FindOneCampus',
  description:
    'Read the Terms & Conditions for FindOneCampus — outlining user agreements, provider policies, shop purchases, SMM services, and digital content guidelines.',
};

export default function TermsAndConditions() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-10 pt-16 sm:pt-28 pb-24">
      <div className="inline-flex items-center gap-2.5 text-xs tracking-[0.25em] uppercase text-primary font-medium mb-6">
        <span className="w-6 h-px bg-primary"></span>
        Legal
      </div>

      <h1
        className="serif mb-10"
        style={{ fontSize: 'clamp(40px, 7vw, 80px)', lineHeight: 0.95, letterSpacing: '-0.02em' }}
      >
        Terms &amp; <span className="serif-italic gradient-text">Conditions</span>
      </h1>

      <div className="space-y-8 text-ink/75 leading-relaxed text-sm sm:text-base">
        <p className="text-sm text-muted">
          Last updated: 31 December 2026
        </p>
        <nav aria-label="On this page" className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6">
          <h2 className="font-semibold text-ink mb-3">On this page</h2>
          <div className="grid sm:grid-cols-2 gap-2 text-sm">
            <a href="#section-1" className="hover:text-primary hover:underline">1. Acceptance of Terms &amp; Platform Overview</a>
            <a href="#section-2" className="hover:text-primary hover:underline">2. User Eligibility &amp; Account Security</a>
            <a href="#section-3" className="hover:text-primary hover:underline">3. Service Provider Directory &amp; Off-Platform Engagements</a>
            <a href="#section-4" className="hover:text-primary hover:underline">4. Affiliate Shopping &amp; Existing Shop Orders</a>
            <a href="#section-5" className="hover:text-primary hover:underline">5. MX2ViralWorld (SMM Panel) Terms</a>
            <a href="#section-6" className="hover:text-primary hover:underline">6. Digital Products &amp; Campus Toolkit</a>
            <a href="#section-7" className="hover:text-primary hover:underline">7. Prohibited Conduct</a>
            <a href="#section-8" className="hover:text-primary hover:underline">8. Intellectual Property Rights</a>
            <a href="#section-9" className="hover:text-primary hover:underline">9. Disclaimer of Warranties &amp; Limitation of Liability</a>
            <a href="#section-10" className="hover:text-primary hover:underline">10. Indemnification</a>
            <a href="#section-11" className="hover:text-primary hover:underline">11. Governing Law &amp; Dispute Resolution</a>
            <a href="#section-12" className="hover:text-primary hover:underline">12. Modifications &amp; Contact Information</a>
          </div>
        </nav>


        <section id="section-1" className="scroll-mt-24">
          <h2 className="serif text-xl sm:text-2xl text-ink mb-3">1. Acceptance of Terms &amp; Platform Overview</h2>
          <p className="mb-3">
            Welcome to <strong className="text-ink font-medium">FindOneCampus</strong> (&quot;we,&quot; &quot;us,&quot; or
            &quot;our&quot;). These Terms &amp; Conditions (&quot;Terms&quot;) constitute a legally binding
            agreement between you and FindOneCampus governing your access to and use of our website, provider
            directory, digital learning library, online shop, and integrated tools.
          </p>
          <p>
            By accessing, browsing, registering an account, or completing a transaction on FindOneCampus, you
            confirm that you have read, understood, and agreed to be bound by these Terms and our Privacy Policy.
            If you do not agree with any provision herein, you must discontinue use of the platform immediately.
          </p>
        </section>

        <section id="section-2" className="scroll-mt-24">
          <h2 className="serif text-xl sm:text-2xl text-ink mb-3">2. User Eligibility &amp; Account Security</h2>
          <p className="mb-3">
            To register as a Service Provider or purchase products on FindOneCampus, you must be at least 16
            years of age and possess the legal capacity to enter into binding agreements. You agree to provide
            accurate, current, and complete information during registration and checkout.
          </p>
          <p>
            You are solely responsible for maintaining the confidentiality of your login credentials and browser
            sessions. Any activity occurring under your account or local session is your responsibility. You
            agree to notify us promptly at{' '}
            <a href="mailto:info5onecampus@gmail.com" className="text-primary font-medium hover:underline">
              info5onecampus@gmail.com
            </a>{' '}
            if you suspect unauthorized access to your profile or private order link.
          </p>
        </section>

        <section id="section-3" className="scroll-mt-24">
          <h2 className="serif text-xl sm:text-2xl text-ink mb-3">3. Service Provider Directory &amp; Off-Platform Engagements</h2>
          <p className="mb-3">
            FindOneCampus operates a discovery directory connecting clients and students with independent service
            providers across campuses and cities. Service Providers are independent entities—not employees,
            agents, or contractors of FindOneCampus.
          </p>
          <ul className="list-disc list-inside space-y-2.5 ml-2">
            <li>
              <strong className="text-ink font-medium">Accuracy &amp; Conduct:</strong> Providers are solely
              responsible for the truthfulness of their listed skills, pricing, qualifications, and portfolio
              samples.
            </li>
            <li>
              <strong className="text-ink font-medium">Direct Negotiations:</strong> All project scoping,
              negotiations, and service agreements between clients and providers take place directly off-platform
              (such as via WhatsApp). FindOneCampus is not a party to contracts formed between users and assumes no
              liability for service quality, missed deadlines, payment disputes, or personal safety during
              in-person meetings.
            </li>
            <li>
              <strong className="text-ink font-medium">Pro Memberships &amp; Verification:</strong> Paid Pro
              Memberships and Verified Badges enhance directory visibility and confirm basic identity or profile
              checks, but they do not constitute a guarantee or endorsement of a provider&apos;s workmanship.
              Fees for activated memberships and completed verification reviews are assessed under the terms shown at purchase, subject to applicable consumer rights.
            </li>
          </ul>
        </section>

        <section id="section-4" className="scroll-mt-24">
          <h2 className="serif text-xl sm:text-2xl text-ink mb-3">4. Affiliate Shopping &amp; Existing Shop Orders</h2>
          <p className="mb-3">FindOneCampus is transitioning its shop to an AliExpress affiliate storefront. The live catalogue depends on activation of the required API access. When available, affiliate links will direct you to AliExpress, where purchases are completed. We may receive commissions on qualifying purchases.</p>
          <ul className="list-disc list-inside space-y-2.5 ml-2">
            <li><strong className="text-ink">Prices and availability:</strong> Confirm the final product price, currency, delivery fees, availability and any import charges on AliExpress before buying.</li>
            <li><strong className="text-ink">Checkout and fulfilment:</strong> The seller and AliExpress handle purchases made on AliExpress, including payment, delivery, tracking, disputes and returns, under their applicable terms. A FindOneCampus shopping list does not create an order.</li>
            <li><strong className="text-ink">Existing direct orders:</strong> If you previously purchased physical goods directly from FindOneCampus, contact us with your original order reference. Taking the old storefront out of public navigation does not cancel those orders or your existing rights.</li>
          </ul>
        </section>

        <section id="section-5" className="scroll-mt-24">
          <h2 className="serif text-xl sm:text-2xl text-ink mb-3">5. MX2ViralWorld (SMM Panel) Terms</h2>
          <p className="mb-3">
            MX2ViralWorld is our integrated social media marketing and growth panel. Payments are processed
            securely via <strong className="text-ink font-medium">Flutterwave</strong>. By placing an order on
            MX2ViralWorld, you acknowledge and agree to the following conditions:
          </p>
          <ul className="list-disc list-inside space-y-2.5 ml-2">
            <li>
              <strong className="text-ink font-medium">Third-Party Dependencies:</strong> Delivery speeds and
              engagement metrics rely on external upstream APIs and third-party social media platforms. Because
              social networks frequently update their algorithms, delivery times are estimates rather than
              guarantees.
            </li>
            <li>
              <strong className="text-ink font-medium">Order Requirements:</strong> Target accounts or posts must
              remain public and unchanged throughout order execution. FindOneCampus is not liable for failed or
              stalled orders caused by private accounts, deleted posts, or changed usernames.
            </li>
            <li>
              <strong className="text-ink font-medium">Refunds &amp; Credits:</strong> If an order fails to
              deliver due to a verified technical or upstream API fault, a full or partial refund (or equivalent
              platform wallet credit) will be issued. Completed orders are reviewed in accordance with the applicable service terms and consumer rights. You agree not to use MX2ViralWorld for unlawful, defamatory, or policy-violating
              campaigns.
            </li>
          </ul>
        </section>

        <section id="section-6" className="scroll-mt-24">
          <h2 className="serif text-xl sm:text-2xl text-ink mb-3">6. Digital Products &amp; Campus Toolkit</h2>
          <p className="mb-3">Books and courses can be browsed and purchased through guest checkout without creating a reader account. Follow the item description and payment instructions shown at checkout. After payment is verified, use the order page to download or access the purchased materials. Keep private order links and payment references secure.</p>
          <p className="mb-3">Purchased course and book materials remain subject to the applicable creator licence. Unless permitted by the licence, they may not be redistributed or resold.</p>
          <h3 className="font-semibold text-ink mt-6 mb-2">Campus Toolkit</h3>
          <p className="mb-3">The Toolkit allows users to create and preview their own documents. Some downloads are paid. The full-price option excludes FindOneCampus branding and includes supported personal or organisation images; a lower-priced FOC-branded option includes our watermark and excludes customer-uploaded imagery. Prices and available features are shown before payment. Review the selected template and document before confirming.</p>
          <p className="mb-3">You retain rights in your original content and are responsible for having permission to use any images, logos or other material you provide. You may use your completed documents for their intended personal or professional purposes. Our software and template assets remain protected; do not redistribute the underlying templates as a competing product.</p>
          <p>If payment is verified but delivery fails, use the available recovery option or contact support with your reference before paying again. Refunds are reviewed according to the product, circumstances and applicable consumer rights. Nothing in these terms removes mandatory rights or remedies.</p>
        </section>

        <section id="section-7" className="scroll-mt-24">
          <h2 className="serif text-xl sm:text-2xl text-ink mb-3">7. Prohibited Conduct</h2>
          <p className="mb-3">When using FindOneCampus, you agree not to:</p>
          <ul className="list-disc list-inside space-y-2.5 ml-2">
            <li>Post false, misleading, fraudulent, or impersonating provider profiles or reviews.</li>
            <li>
              Use the platform to advertise illegal goods, academic dishonesty services (such as exam fraud),
              adult content, or scams.
            </li>
            <li>
              Scrape, harvest, or bulk-extract provider WhatsApp numbers, emails, or directory data using
              automated bots or scripts.
            </li>
            <li>
              Attempt to bypass payment gateways, reverse-engineer platform source code, or distribute pirated
              copies of paid courses and e-books.
            </li>
          </ul>
          <p className="mt-3">
            We reserve the right to suspend or permanently terminate any account or listing that violates these
            rules, subject to applicable law and consumer rights.
          </p>
        </section>

        <section id="section-8" className="scroll-mt-24">
          <h2 className="serif text-xl sm:text-2xl text-ink mb-3">8. Intellectual Property Rights</h2>
          <p>
            Original platform software, designs, trademarks, logos and editorial content are owned by FindOneCampus or used under applicable licences. E-books, courses, and downloadable study materials
            remain the copyrighted property of their respective authors, instructors, and creators. Unauthorized
            reproduction, resale, public sharing, or redistribution of any platform or creator content is
            strictly prohibited and may result in civil or criminal liability.
          </p>
        </section>

        <section id="section-9" className="scroll-mt-24">
          <h2 className="serif text-xl sm:text-2xl text-ink mb-3">9. Disclaimer of Warranties &amp; Limitation of Liability</h2>
          <p className="mb-3">
            FindOneCampus is provided on an &quot;as is&quot; and &quot;as available&quot; basis without
            warranties of any kind, whether express or implied, including implied warranties of merchantability,
            fitness for a particular purpose, or uninterrupted availability.
          </p>
          <p>
            To the fullest extent permitted by applicable law, FindOneCampus, its founders, affiliates, and
            partners shall not be liable for any indirect, incidental, special, consequential, or punitive
            damages—including loss of profits, data, goodwill, or off-platform service disputes—arising out of
            your use of or inability to use the platform. In any event, our total aggregate liability for a transaction is limited to the amount paid where permitted by applicable law. These limitations do not restrict liability or rights that cannot lawfully be excluded.
          </p>
        </section>

        <section id="section-10" className="scroll-mt-24">
          <h2 className="serif text-xl sm:text-2xl text-ink mb-3">10. Indemnification</h2>
          <p>
            You agree to defend, indemnify, and hold harmless FindOneCampus and its team from and against any
            claims, liabilities, damages, losses, and expenses (including reasonable legal fees) arising out of
            your breach of these Terms, your violation of any law or third-party right, or services you render
            or procure through the provider directory.
          </p>
        </section>

        <section id="section-11" className="scroll-mt-24">
          <h2 className="serif text-xl sm:text-2xl text-ink mb-3">11. Governing Law &amp; Dispute Resolution</h2>
          <p>
            These Terms &amp; Conditions shall be governed by and construed in accordance with the laws of the
            Federal Republic of Nigeria. Any dispute, controversy, or claim arising out of or relating to these
            Terms shall first be addressed amicably through good-faith negotiation by contacting our support
            team. If unresolved within 30 days, the dispute shall be submitted to the exclusive jurisdiction of
            the competent courts in Nigeria, subject to mandatory rights and dispute resolution rules that apply to you.
          </p>
        </section>

        <section id="section-12" className="scroll-mt-24">
          <h2 className="serif text-xl sm:text-2xl text-ink mb-3">12. Modifications &amp; Contact Information</h2>
          <p>
            We reserve the right to update or modify these Terms at any time to reflect new services, legal
            requirements, or operational adjustments. Updates are communicated through this page and take effect as permitted by applicable law.
            For questions, dispute reports, or legal notices, please contact us at{' '}
            <a href="mailto:info5onecampus@gmail.com" className="text-primary font-medium hover:underline">
              info5onecampus@gmail.com
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}