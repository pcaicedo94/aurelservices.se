<?php

declare(strict_types=1);

namespace Aurel;

/**
 * The four emails, same content and same markup as
 * pages/api/booking.js (customerEmail, adminEmail) and pages/api/contact.js
 * (customerEmail, adminEmail).
 *
 * Each method mirrors its JavaScript twin line for line, concatenating the
 * EmailLayout helpers rather than writing markup inline: the helpers already
 * carry their own newline and indent, so the two backends produce the same
 * bytes. tests/test_email_layout.php proves it.
 *
 * Pure string building, no transport: tests/test_messages.php renders these
 * without PHPMailer, MySQL or a network.
 */
final class Messages
{
    /* ------------------------------- booking ------------------------------ */

    /**
     * The client's "förfrågan mottagen" text (Textosweb.docx, 2026-11-26): the
     * website sends a free, non-binding request, and Aurel answers with an
     * offer. The wished-for date gets the highlight band; the address and the
     * preliminary price follow as a short bulleted list.
     *
     * @param array<string,mixed> $data
     */
    public static function bookingCustomer(array $data, string $when): string
    {
        $price = BookingRules::formatPrice((float) $data['totalPrice']);
        // Says whether the figure is a month of cleaning or one visit, and
        // whether RUT is already off it: BookingRules::priceBasis().
        $priceLabel = (string) ($data['priceLabel'] ?? BookingRules::DEFAULT_PRICE_LABEL);
        $priceNote = (string) ($data['priceNote'] ?? '');

        $inner = EmailLayout::paragraph('Hej <strong>' . Escape::html($data['name']) . '</strong>!')
            . EmailLayout::paragraph('Tack för din förfrågan och för ditt intresse för Aurel Städ &amp; Allservice AB!')
            . EmailLayout::paragraph(
                'Vi har tagit emot dina uppgifter för <strong>' . Escape::html($data['cleaningType'])
                . '</strong> och kommer nu att gå igenom dina önskemål för att kunna erbjuda dig en städlösning som passar just ditt hem.'
            )
            // The band shows the time the customer asked for, and says so.
            // A förfrågan does not reserve the hour (Pablo, 2026-11-28), so a
            // bare date in a highlight band read like a confirmed booking.
            . EmailLayout::highlight($when, 'Önskad tid. Den är inte bokad ännu. Vi bekräftar en tid i prisförslaget.')
            . EmailLayout::TABLE_OPEN_SPACED
            . EmailLayout::bullet('Adress', $data['address'])
            . EmailLayout::priceBullet($priceLabel, $price)
            . EmailLayout::TABLE_CLOSE
            . ($priceNote === '' ? '' : EmailLayout::fineprint($priceNote))
            . EmailLayout::paragraph('Vi återkommer via e-post med ett prisförslag och information om tillgängliga tider.')
            . EmailLayout::paragraph(
                'Observera att din förfrågan är kostnadsfri och inte innebär någon bindande bokning. Ett eventuellt resetillägg anges separat i prisförslaget.'
            )
            . EmailLayout::paragraph('Har du frågor under tiden är du varmt välkommen att kontakta oss.')
            . EmailLayout::SIGNATURE;

        return EmailLayout::shell(
            'Tack för din förfrågan!',
            $inner,
            $data['cleaningType'] . ' — ' . $when
        );
    }

    /**
     * @param array<string,mixed> $data
     * @param list<array{0:string,1:string}> $details
     */
    public static function bookingAdmin(array $data, array $details, string $when): string
    {
        $rows = EmailLayout::row('Tjänst', $data['cleaningType'], false, true)
            . EmailLayout::row('Kund', $data['name'], false, true)
            . EmailLayout::row('E-post', $data['email'], false, false, 'mailto:' . $data['email'])
            . EmailLayout::row('Telefon', $data['phone'], false, false, 'tel:' . $data['phone'])
            . EmailLayout::row('Adress', $data['address'])
            . EmailLayout::row('Datum/tid', $when);
        // Everything else the form sent (contact preference, add-ons, rooms...).
        foreach ($details as [$label, $value]) {
            $rows .= EmailLayout::row($label, $value);
        }

        // No "could not be saved" warning here, unlike pages/api/booking.js: the
        // row is written before any mail goes out, so a booking that is mailed
        // is a booking that exists. See BookingStore.
        $price = BookingRules::formatPrice((float) $data['totalPrice']);
        // The same label and note the customer sees, so the office is quoting
        // back the figure the customer read, not a number that means something
        // else.
        $priceLabel = (string) ($data['priceLabel'] ?? BookingRules::DEFAULT_PRICE_LABEL);
        $priceNote = (string) ($data['priceNote'] ?? '');
        $inner = EmailLayout::TABLE_OPEN
            . $rows
            . EmailLayout::priceRow($priceLabel, $price)
            . EmailLayout::TABLE_CLOSE
            . ($priceNote === '' ? '' : EmailLayout::fineprint($priceNote));

        return EmailLayout::shell(
            'Ny bokningsförfrågan',
            $inner,
            $data['name'] . ' — ' . $data['cleaningType'] . ' ' . $when
        );
    }

    /* ------------------------------- contact ------------------------------ */

    /**
     * This mail goes to whatever address was typed in, so it repeats none of
     * the sender's text (no message, no details): otherwise the form could be
     * used to deliver someone else's words from our address. Only a plausible
     * name stays.
     *
     * @param array<string,mixed> $data
     */
    public static function contactCustomer(array $data): string
    {
        $name = AntiSpam::greetingName($data['name'] ?? '');
        $greeting = $name === '' ? '' : ' <strong>' . Escape::html($name) . '</strong>';

        $inner = EmailLayout::paragraph('Hej' . $greeting . ',')
            // Q90, confirmed by the client on 2026-10-15: always within 24 hours.
            . EmailLayout::paragraph(
                'Tack för att du kontaktar oss. Vi har tagit emot ditt meddelande och du får svar '
                . 'inom 24 timmar.'
            )
            . EmailLayout::SIGNATURE;

        return EmailLayout::shell(
            'Tack för ditt meddelande!',
            $inner,
            'Vi har tagit emot ditt meddelande. Du får svar inom 24 timmar.'
        );
    }

    /** @param array<string,mixed> $data */
    public static function contactAdmin(array $data): string
    {
        $rows = EmailLayout::row('Namn', $data['name'], false, true)
            . EmailLayout::row('E-post', $data['email'], false, false, 'mailto:' . $data['email'])
            . EmailLayout::row('Telefon', $data['phone'], false, false, 'tel:' . $data['phone'])
            . EmailLayout::row('Ämne', $data['subject']);
        /** @var list<array{0:string,1:string}> $details */
        $details = $data['details'];
        foreach ($details as [$label, $value]) {
            $rows .= EmailLayout::row($label, $value);
        }

        $text = (string) $data['text'];
        $message = $text === ''
            ? ''
            : "\n            <p style=\"margin: 24px 0 8px; color: #6c757d; font-size: 13px; "
                . "text-transform: uppercase; letter-spacing: 0.04em;\">Meddelande</p>"
                . "\n            <blockquote style=\"margin: 0; padding: 16px 18px; "
                . "background-color: #f8f9fa; border-left: 4px solid #34a783; border-radius: 10px; "
                . "font-size: 15px; line-height: 1.6; color: #212529;\">"
                . Escape::htmlMultiline($text) . '</blockquote>';

        $inner = EmailLayout::TABLE_OPEN . $rows . EmailLayout::TABLE_CLOSE . $message;

        $who = ($data['name'] ?? '') !== '' ? $data['name'] : $data['email'];

        return EmailLayout::shell(
            'Nytt meddelande från webbsidan',
            $inner,
            $data['subject'] . ' — ' . $who
        );
    }
}
