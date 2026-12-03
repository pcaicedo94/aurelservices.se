<?php

declare(strict_types=1);

use Aurel\Config;
use Aurel\Mailer;
use Aurel\Tests\Check;

/**
 * The staging mail redirect. Same expectations as redirectForStaging() in
 * utils/mailer.js, because the test subdomain and the Vercel staging site have
 * to behave identically: a booking made on either one must never put a message
 * in a customer's inbox or in info@aurelservice.se.
 *
 * Everything here runs in dry-run mode, so no SMTP connection is opened.
 */

/** @return array{to:string,subject:string,html:string,replyTo?:string} */
function mailerTestMessage(string $to = 'kund@example.com'): array
{
    return ['to' => $to, 'subject' => 'Bokningsbekräftelse', 'html' => '<p>Hej</p>'];
}

/** Sends one message through a dry-run Mailer and returns what it recorded. */
function mailerTestSend(array $overrides, array $message, ?string $host): array
{
    $previous = $_SERVER['HTTP_HOST'] ?? null;
    if ($host === null) {
        unset($_SERVER['HTTP_HOST']);
    } else {
        $_SERVER['HTTP_HOST'] = $host;
    }

    try {
        $mailer = new Mailer(new Config($overrides), true);
        $mailer->send($message);
        $sent = $mailer->sentMessages();
    } finally {
        if ($previous === null) {
            unset($_SERVER['HTTP_HOST']);
        } else {
            $_SERVER['HTTP_HOST'] = $previous;
        }
    }

    return $sent[0];
}

Check::section('Mailer::isLiveHost');

Check::true('the bare domain is live', Mailer::isLiveHost('aurelservice.se'));
Check::true('www is live', Mailer::isLiveHost('www.aurelservice.se'));
Check::true('case does not matter', Mailer::isLiveHost('WWW.AurelService.SE'));
Check::true('a port does not matter', Mailer::isLiveHost('aurelservice.se:443'));
Check::true('a trailing dot does not matter', Mailer::isLiveHost('aurelservice.se.'));
Check::false('the test subdomain is not live', Mailer::isLiveHost('ny.aurelservice.se'));
Check::false('no host (CLI, cron) is not live', Mailer::isLiveHost(''));
Check::false('a look-alike domain is not live', Mailer::isLiveHost('aurelservice.se.evil.example'));
Check::false('the plural spelling is not live', Mailer::isLiveHost('aurelservices.se'));

Check::section('Mailer: redirect off by default');

$sent = mailerTestSend([], mailerTestMessage(), 'ny.aurelservice.se');
Check::is('an unset redirect leaves the recipient alone', $sent['to'], 'kund@example.com');
Check::is('and leaves the subject alone', $sent['subject'], 'Bokningsbekräftelse');

$sent = mailerTestSend(['mail_redirect_to' => '   '], mailerTestMessage(), 'ny.aurelservice.se');
Check::is('whitespace is not an address', $sent['to'], 'kund@example.com');

Check::section('Mailer: redirect on the test subdomain');

$sent = mailerTestSend(
    ['mail_redirect_to' => 'dev@example.com'],
    mailerTestMessage(),
    'ny.aurelservice.se'
);
Check::is('the message goes to the developer', $sent['to'], 'dev@example.com');
Check::is(
    'and the real recipient is kept in the subject',
    $sent['subject'],
    '[staging → kund@example.com] Bokningsbekräftelse'
);

$sent = mailerTestSend(
    ['mail_redirect_to' => 'dev@example.com'],
    mailerTestMessage('info@aurelservice.se'),
    'ny.aurelservice.se'
);
Check::is('the internal notice is diverted too', $sent['to'], 'dev@example.com');
Check::contains(
    'and says so in the subject',
    $sent['subject'],
    '[staging → info@aurelservice.se]'
);

$sent = mailerTestSend(['mail_redirect_to' => 'dev@example.com'], mailerTestMessage(), null);
Check::is('with no host at all the redirect still applies', $sent['to'], 'dev@example.com');

Check::section('Mailer: the live site refuses the redirect');

$sent = mailerTestSend(
    ['mail_redirect_to' => 'dev@example.com'],
    mailerTestMessage(),
    'www.aurelservice.se'
);
Check::is('a stale config cannot divert customer mail', $sent['to'], 'kund@example.com');
Check::is('nor touch the subject', $sent['subject'], 'Bokningsbekräftelse');

$sent = mailerTestSend(
    ['mail_redirect_to' => 'dev@example.com'],
    mailerTestMessage(),
    'aurelservice.se'
);
Check::is('the bare domain refuses it as well', $sent['to'], 'kund@example.com');

Check::section('Mailer: the redirect address is still an address');

$caught = null;
try {
    mailerTestSend(
        ['mail_redirect_to' => 'not-an-address'],
        mailerTestMessage(),
        'ny.aurelservice.se'
    );
} catch (RuntimeException $e) {
    $caught = $e->getMessage();
}
Check::true('an invalid redirect address is refused, not sent blind', $caught !== null);
