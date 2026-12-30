<?php

declare(strict_types=1);

namespace Aurel;

/**
 * Where a request came from, as the site measured it (lib/origin.js): the
 * channel — a tagged link, an ad click or the referring site — and the first
 * page of the visit. The forms send it in two fields of their own; the browser
 * keeps it in memory only, so no cookie is involved.
 *
 * The keys and labels repeat lib/origin.js: keep them equal. Bookings label the
 * same two keys through BookingRules::detailFields(); the contact endpoint adds
 * them with rows().
 */
final class Origin
{
    public const SOURCE_KEY = 'originSource';
    public const LANDING_KEY = 'originLanding';
    public const SOURCE_LABEL = 'Trafikkälla';
    public const LANDING_LABEL = 'Landningssida';
    public const MAX_LENGTH = 120;

    /** @param mixed $value */
    public static function clean($value): string
    {
        if (!is_string($value)) {
            return '';
        }
        $text = (string) preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $value);
        $text = (string) preg_replace('/\s+/u', ' ', Escape::singleLine($text));

        return trim(mb_substr(trim($text), 0, self::MAX_LENGTH, 'UTF-8'));
    }

    /**
     * [label, value] rows for the office mail, from the two fields a form sent.
     * Empty when it sent neither.
     *
     * @param array<string,mixed> $body
     * @return list<array{0:string,1:string}>
     */
    public static function rows(array $body): array
    {
        $rows = [];
        foreach ([self::SOURCE_KEY => self::SOURCE_LABEL, self::LANDING_KEY => self::LANDING_LABEL] as $key => $label) {
            $value = self::clean($body[$key] ?? null);
            if ($value !== '') {
                $rows[] = [$label, $value];
            }
        }

        return $rows;
    }
}
