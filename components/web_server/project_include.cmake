set(WEB_SERVER_EMBED_SCRIPT "${CMAKE_CURRENT_LIST_DIR}/tools/embed_assets.py")

# Embed a built web UI in a component as gzipped C arrays, rebuilt when its inputs change.
#   TARGET            The component library, ${COMPONENT_LIB}.
#   DIST              The folder the UI builds into. Its files are served from /.
#   EXTRA             More files to serve, each as <url path>=<file>.
#   BUILD_COMMAND     The command that fills DIST.
#   WORKING_DIRECTORY Where BUILD_COMMAND runs.
#   DEPENDS           The files whose change triggers a rebuild.
function(web_server_embed_assets)
    cmake_parse_arguments(ARG "" "TARGET;DIST;WORKING_DIRECTORY" "BUILD_COMMAND;DEPENDS;EXTRA" ${ARGN})
    set(output "${CMAKE_CURRENT_BINARY_DIR}/web_server_assets_data.c")
    set(extra_arguments)
    foreach(entry IN LISTS ARG_EXTRA)
        list(APPEND extra_arguments --extra "${entry}")
    endforeach()
    idf_build_get_property(python PYTHON)
    add_custom_command(
        OUTPUT "${output}"
        COMMAND ${ARG_BUILD_COMMAND}
        COMMAND "${python}" "${WEB_SERVER_EMBED_SCRIPT}" "${ARG_DIST}" "${output}" ${extra_arguments}
        DEPENDS ${ARG_DEPENDS} "${WEB_SERVER_EMBED_SCRIPT}"
        WORKING_DIRECTORY "${ARG_WORKING_DIRECTORY}"
        COMMENT "Building and embedding the web UI"
        VERBATIM)
    target_sources(${ARG_TARGET} PRIVATE "${output}")
endfunction()
