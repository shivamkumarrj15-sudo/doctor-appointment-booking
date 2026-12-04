-- ============================================================================
-- Migration 0005: Unlimited Video Ads, Custom Delay Timer, Guide Video Bucket
-- and Admin Notification Email Defaults
-- ============================================================================

do $$
declare
  c_rec record;
begin
  -- Remove old placement / 5-10s video_duration_sec constraints safely regardless of auto-generated name
  for c_rec in
    select conname, pg_get_constraintdef(oid) as def
    from pg_constraint
    where conrelid = 'public.website_ads'::regclass
      and contype = 'c'
  loop
    if c_rec.def ilike '%placement%' or c_rec.def ilike '%video_duration_sec%' then
      execute format('alter table public.website_ads drop constraint if exists %I', c_rec.conname);
    end if;
  end loop;
end $$;

alter table public.website_ads
  alter column video_duration_sec set default 0;

alter table public.website_ads
  add column if not exists delay_seconds integer not null default 0,
  add column if not exists autoplay boolean not null default true;

alter table public.website_ads
  add constraint website_ads_placement_check
    check (placement in ('front', 'bottom', 'guide')),
  add constraint website_ads_video_duration_sec_check
    check (video_duration_sec >= 0),
  add constraint website_ads_delay_seconds_check
    check (delay_seconds >= 0);

-- Update placeholder SLA emails to configured Admin & Support Gmail addresses
update public.sla_settings
set
  support_email = case
    when support_email in ('support@predator.qzz.io', '') then 'shivamkumarrj15@gmail.com'
    else support_email
  end,
  admin_notification_email = case
    when admin_notification_email in ('admin@predator.qzz.io', '') then 'shivamkumarrj225@gmail.com'
    else admin_notification_email
  end,
  updated_at = now()
where id = 1;

-- Public-readable marketing-media storage bucket (ADMIN upload/manage only; streams full MP4/WebM videos)
do $$
begin
  if to_regclass('storage.buckets') is not null then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values (
      'marketing-media',
      'marketing-media',
      true,
      52428800,
      array[
        'video/mp4', 'video/webm', 'video/quicktime', 'video/ogg', 'video/x-msvideo',
        'image/png', 'image/jpeg', 'image/webp', 'image/gif'
      ]
    )
    on conflict (id) do update
    set
      public = true,
      file_size_limit = 52428800;
  end if;

  if to_regclass('storage.objects') is not null then
    execute 'drop policy if exists "Public reads marketing media" on storage.objects';
    execute $pol$
      create policy "Public reads marketing media"
        on storage.objects for select
        using (bucket_id = 'marketing-media')
    $pol$;

    execute 'drop policy if exists "Admin uploads marketing media" on storage.objects';
    execute $pol$
      create policy "Admin uploads marketing media"
        on storage.objects for insert
        to authenticated
        with check (
          bucket_id = 'marketing-media'
          and public.is_admin()
        )
    $pol$;

    execute 'drop policy if exists "Admin updates marketing media" on storage.objects';
    execute $pol$
      create policy "Admin updates marketing media"
        on storage.objects for update
        to authenticated
        using (
          bucket_id = 'marketing-media'
          and public.is_admin()
        )
    $pol$;

    execute 'drop policy if exists "Admin deletes marketing media" on storage.objects';
    execute $pol$
      create policy "Admin deletes marketing media"
        on storage.objects for delete
        to authenticated
        using (
          bucket_id = 'marketing-media'
          and public.is_admin()
        )
    $pol$;
  end if;
end $$;
