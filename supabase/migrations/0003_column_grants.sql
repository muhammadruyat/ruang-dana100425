-- Anggota hanya boleh mengubah nama ruang dan profilnya; kode undangan dan id tidak boleh diganti dari client.
revoke update on couples from authenticated;
grant update (workspace_name) on couples to authenticated;
revoke update on users from authenticated;
grant update (display_name, avatar_url) on users to authenticated;
