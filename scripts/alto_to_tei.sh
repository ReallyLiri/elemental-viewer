#!/bin/bash

if [ $# -eq 0 ]; then
    echo "Usage: $0 <directory_path>"
    echo "Converts ALTO XML files to TEI format using XSLT transformation"
    exit 1
fi

DIR_PATH="$1"

if [ ! -d "$DIR_PATH" ]; then
    echo "Error: Directory '$DIR_PATH' does not exist"
    exit 1
fi

XSLT_FILE="alto_to_tei.xsl"

echo "Processing XML files in '$DIR_PATH'..."

for xml_file in "$DIR_PATH"/*.xml; do
    if [ -f "$xml_file" ]; then
        base_name=$(basename "$xml_file" .xml)
        output_file="$DIR_PATH/${base_name}.tei.xml"

        echo "Converting: $xml_file -> $output_file"

        if saxon -xsl:"$XSLT_FILE" -s:"$xml_file" output_file="$output_file"; then
            echo "Successfully converted: $xml_file"
        else
            echo "Error converting: $xml_file"
        fi
    fi
done

rm -f "$XSLT_FILE"
echo "Conversion complete!"