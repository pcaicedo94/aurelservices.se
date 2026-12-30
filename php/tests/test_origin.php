<?php

declare(strict_types=1);

use Aurel\BookingRules;
use Aurel\Messages;
use Aurel\Origin;
use Aurel\Tests\Check;

/**
 * Where a request came from, as the site measured it (lib/origin.js). The
 * classification happens in the browser; the server only labels, cleans and
 * caps the two fields, and must never let them reach the sender's mail.
 */

Check::section('Origin::rows');

Check::same('both fields become labelled rows, source first', Origin::rows([
    'originLanding' => '/foretag/trappstadning/',
    'originSource' => 'Instagram – länk i profilen',
]), [
    ['Trafikkälla', 'Instagram – länk i profilen'],
    ['Landningssida', '/foretag/trappstadning/'],
]);
Check::same('a form that sent neither adds no row', Origin::rows(['name' => 'Åsa']), []);
Check::same('blank values add no row', Origin::rows(['originSource' => "  \n ", 'originLanding' => '']), []);
Check::same('only strings are taken', Origin::rows(['originSource' => ['Google'], 'originLanding' => 42]), []);
Check::same(
    'line breaks and control characters become one space',
    Origin::rows(['originSource' => "Google\r\nBcc: x@evil.example\x07"]),
    [['Trafikkälla', 'Google Bcc: x@evil.example']]
);
Check::is(
    'a long value is capped at 120 characters',
    mb_strlen(Origin::rows(['originSource' => str_repeat('å', 500)])[0][1], 'UTF-8'),
    Origin::MAX_LENGTH
);

Check::section('Origin in a booking');

$rows = BookingRules::collectDetails([
    'area' => 60,
    'foundVia' => 'Rekommendation',
    'originSource' => 'Google (sökning)',
    'originLanding' => 'Startsidan',
    'termsAccepted' => true,
]);
Check::same('the booking labels both, after the answer and before the terms', $rows, [
    ['Yta', '60 m²'],
    ['Hittade oss via', 'Rekommendation'],
    ['Trafikkälla', 'Google (sökning)'],
    ['Landningssida', 'Startsidan'],
    ['Bokningsvillkor', 'Godkända'],
]);
Check::same(
    'the booking record keeps them under their own keys',
    array_intersect_key(
        BookingRules::detailsRecord(['originSource' => 'ChatGPT', 'originLanding' => '/tjanster/']),
        ['originSource' => true, 'originLanding' => true]
    ),
    ['originSource' => 'ChatGPT', 'originLanding' => '/tjanster/']
);

Check::section('Origin in the contact mails');

$contact = [
    'name' => 'Åsa Öberg',
    'email' => 'asa@example.se',
    'phone' => '070-123 45 67',
    'subject' => 'Fråga',
    'text' => 'Hej!',
    'details' => Origin::rows([
        'originSource' => 'Länk från <script>x</script>.example',
        'originLanding' => '/kontakt/',
    ]),
];
$admin = Messages::contactAdmin($contact);
Check::contains('the office mail shows the channel label', $admin, 'Trafikkälla');
Check::contains('the office mail escapes the channel', $admin, '&lt;script&gt;x&lt;/script&gt;.example');
Check::notContains('the office mail has no raw markup from it', $admin, '<script>x');
Check::contains('the office mail shows the first page', $admin, '/kontakt/');
$customer = Messages::contactCustomer($contact);
Check::notContains('the sender\'s mail does not repeat the channel', $customer, 'Trafikkälla');
Check::notContains('the sender\'s mail does not repeat the first page', $customer, '/kontakt/');
