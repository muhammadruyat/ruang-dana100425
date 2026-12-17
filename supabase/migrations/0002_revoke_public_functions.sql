revoke execute on function handle_new_user() from public, anon, authenticated;
revoke execute on function is_couple_member(uuid) from public, anon;
grant execute on function is_couple_member(uuid) to authenticated, service_role;
