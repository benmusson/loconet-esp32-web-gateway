set(WEB_SERVER_EMBED_SCRIPT "${CMAKE_CURRENT_LIST_DIR}/tools/embed_assets.py")

# Embed built web apps in a component as gzipped C arrays, rebuilt when their inputs change.
#   TARGET   The component library, ${COMPONENT_LIB}.
#   MOUNTS   Each built app as <url prefix>=<folder>, such as /=app/dist or /station/=station/dist.
#   EXTRA    More files to serve, each as <url path>=<file>.
#   DEPENDS  The files whose change triggers a rebuild, such as a stamp written whenever the apps are built.
function(web_server_embed_assets)
    cmake_parse_arguments(ARG "" "TARGET" "MOUNTS;DEPENDS;EXTRA" ${ARGN})
    set(output "${CMAKE_CURRENT_BINARY_DIR}/web_server_assets_data.c")
    set(arguments)
    foreach(mount IN LISTS ARG_MOUNTS)
        list(APPEND arguments --mount "${mount}")
    endforeach()
    foreach(entry IN LISTS ARG_EXTRA)
        list(APPEND arguments --extra "${entry}")
    endforeach()
    idf_build_get_property(python PYTHON)
    add_custom_command(
        OUTPUT "${output}"
        COMMAND "${python}" "${WEB_SERVER_EMBED_SCRIPT}" "${output}" ${arguments}
        DEPENDS ${ARG_DEPENDS} "${WEB_SERVER_EMBED_SCRIPT}"
        COMMENT "Embedding the web apps"
        VERBATIM)
    target_sources(${ARG_TARGET} PRIVATE "${output}")
endfunction()
